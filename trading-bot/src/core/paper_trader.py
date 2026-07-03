#!/usr/bin/env python3
"""
Paper Trading Engine for Zerodha AI Trading Bot
Simulates trades without real money - for safe testing.
"""
from __future__ import annotations
import logging
from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal, ROUND_HALF_UP
from typing import Dict, List, Optional

from config.settings import settings


logger = logging.getLogger(__name__)


@dataclass
class Position:
    symbol: str
    side: str
    entry_price: Decimal
    quantity: int
    entry_time: datetime
    confidence: float
    signal_id: int
    paper: bool = True


class PaperTrader:
    def __init__(self, capital: Decimal | None = None):
        self.capital = capital or Decimal(settings.capital)
        self.positions: Dict[str, Position] = {}
        self.trade_log: List[Dict] = []
        self.max_open = settings.max_open_positions
        self.risk_pct = Decimal(settings.max_risk_per_trade_pct) / Decimal(100)
        self.rr = Decimal(settings.risk_reward_ratio)
        self.daily_pnl = Decimal("0")
        self.daily_peak = Decimal("0")
        self.max_daily_loss = Decimal(settings.max_daily_loss_pct) / Decimal(100)

    def can_enter(self, now: Optional[datetime] = None) -> bool:
        return (
            len(self.positions) < self.max_open
            and not settings.is_live_trading
            and not self.hit_daily_loss()
        )

    def size_by_risk(self, entry: Decimal, stop: Decimal) -> int:
        diff = entry - stop
        if diff <= 0:
            return 0
        risk_amount = self.capital * self.risk_pct
        raw = risk_amount / diff
        return int(raw.quantize(Decimal("1"), rounding=ROUND_HALF_UP))

    def hit_daily_loss(self) -> bool:
        if self.daily_pnl >= 0:
            return False
        drawdown = abs(self.daily_pnl) / max(self.daily_peak, self.capital)
        return drawdown >= self.max_daily_loss

    def open(self, signal: Dict, now: Optional[datetime] = None) -> Optional[Position]:
        if not self.can_enter(now):
            return None
        entry = Decimal(str(signal["entry"]))
        stop = Decimal(str(signal["stop_loss"]))
        qty = self.size_by_risk(entry, stop)
        if qty <= 0:
            return None
        position = Position(
            symbol=signal["symbol"],
            side=signal.get("signal_type", "BUY").upper(),
            entry_price=entry,
            quantity=qty,
            entry_time=now or datetime.now(),
            confidence=Decimal(str(signal.get("confidence", 0))),
            signal_id=int(signal.get("signal_id", 0)),
            paper=True,
        )
        self.positions[signal["symbol"]] = position
        logger.info(f"Paper trade entered: {signal['symbol']} qty {qty}")
        return position

    def close(self, symbol: str, price: Decimal, reason: str = "manual") -> Optional[Dict]:
        position = self.positions.pop(symbol, None)
        if not position:
            return None
        multiplier = Decimal("1") if position.side == "BUY" else Decimal("-1")
        pnl = multiplier * (price - position.entry_price) * Decimal(position.quantity)
        self.daily_pnl += pnl
        if self.daily_pnl > self.daily_peak:
            self.daily_peak = self.daily_pnl
        trade = {
            "symbol": symbol,
            "side": position.side,
            "quantity": position.quantity,
            "entry_price": float(position.entry_price),
            "exit_price": float(price),
            "pnl": float(pnl),
            "reason": reason,
            "timestamp": datetime.now().isoformat(),
        }
        self.trade_log.append(trade)
        return trade

    def update_positions(self, quotes: Dict[str, Decimal]) -> List[Dict]:
        exits: List[Dict] = []
        for symbol, position in list(self.positions.items()):
            price = quotes.get(symbol)
            if price is None:
                continue
            if position.side == "BUY" and price < position.entry_price:
                trade = self.close(symbol, price, "trailing_stop")
            elif position.side == "SELL" and price > position.entry_price:
                trade = self.close(symbol, price, "trailing_stop")
            else:
                exits.append({
                    "symbol": symbol,
                    "current_price": float(price),
                    "unrealized_pnl": float(
                        (price - position.entry_price) * Decimal(position.quantity)
                    ),
                })
        return exits
