#!/usr/bin/env python3
"""
Live Trading Engine for Zerodha AI Trading Bot
Places real orders via Zerodha Kite API
"""
from __future__ import annotations
import logging
from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal, ROUND_HALF_UP
from typing import Dict, List, Optional

import requests

from config.settings import settings

logger = logging.getLogger(__name__)


@dataclass
class LivePosition:
    order_id: str
    symbol: str
    side: str
    entry_price: Decimal
    quantity: int
    entry_time: datetime
    confidence: float
    signal_id: int
    target_price: Optional[Decimal] = None
    stop_loss_price: Optional[Decimal] = None
    stop_loss_order_id: Optional[str] = None


class LiveTrader:
    """
    Places real orders via Zerodha Kite API.
    Requires valid Zerodha credentials in .env
    """

    def __init__(self):
        self.api_key = settings.kite_api_key
        self.access_token = settings.kite_access_token
        self.base_url = "https://api.kite.trade"
        self.positions: Dict[str, LivePosition] = {}
        self.trade_log: List[Dict] = []
        self.max_open = settings.max_open_positions
        self.risk_pct = Decimal(settings.max_risk_per_trade_pct) / Decimal(100)
        self.rr = Decimal(settings.risk_reward_ratio)
        self.daily_pnl = Decimal("0")

        if not self.api_key or not self.access_token:
            raise ValueError(
                "❌ Zerodha credentials missing! Set KITE_API_KEY and KITE_ACCESS_TOKEN in .env"
            )
        logger.info("🔥 Live Trader initialized with Zerodha Kite API")

    def _headers(self) -> Dict[str, str]:
        return {
            "Authorization": f"token {self.api_key}:{self.access_token}",
            "X-Kite-Version": "3",
        }

    def can_enter(self) -> bool:
        return len(self.positions) < self.max_open

    def size_by_risk(self, entry: Decimal, stop: Decimal) -> int:
        diff = abs(entry - stop)
        if diff <= 0:
            return 0
        risk_amount = Decimal(str(settings.capital)) * self.risk_pct
        raw = risk_amount / diff
        qty = int(raw.quantize(Decimal("1"), rounding=ROUND_HALF_UP))
        return max(1, qty)

    def open(self, signal: Dict, now: Optional[datetime] = None) -> Optional[LivePosition]:
        """Place a real order on Zerodha"""
        if not self.can_enter():
            logger.warning("🛑 Cannot enter: already at max positions")
            return None

        try:
            entry = Decimal(str(signal["entry"]))
            stop = Decimal(str(signal["stop_loss"]))
            target = signal.get("extra", {}).get("target")
            if target:
                target = Decimal(str(target))

            qty = self.size_by_risk(entry, stop)
            if qty <= 0:
                logger.warning("⚠️  Invalid quantity: %s", qty)
                return None

            side = signal.get("signal_type", "BUY").upper()
            symbol = signal["symbol"]

            # Place market order
            order_id = self._place_order(
                symbol=symbol,
                side=side,
                quantity=qty,
                order_type="MARKET",
                price=None,
            )

            if not order_id:
                logger.error("❌ Failed to place order for %s", symbol)
                return None

            position = LivePosition(
                order_id=order_id,
                symbol=symbol,
                side=side,
                entry_price=entry,
                quantity=qty,
                entry_time=now or datetime.now(),
                confidence=float(signal.get("confidence", 0)),
                signal_id=int(signal.get("signal_id", 0)),
                target_price=target,
                stop_loss_price=stop,
            )

            self.positions[symbol] = position

            # Place stop loss order
            if stop:
                sl_order_id = self._place_order(
                    symbol=symbol,
                    side="SELL" if side == "BUY" else "BUY",
                    quantity=qty,
                    order_type="STOP_LOSS",
                    price=stop,
                    parent_order_id=order_id,
                )
                if sl_order_id:
                    position.stop_loss_order_id = sl_order_id

            logger.info(
                f"✅ Live order placed: {symbol} {side} x{qty} @ ₹{entry} (Order: {order_id})"
            )
            return position

        except Exception as exc:
            logger.error("❌ Order placement failed: %s", exc)
            return None

    def close(
        self,
        symbol: str,
        price: Decimal,
        reason: str = "manual",
        order_id: Optional[str] = None,
    ) -> Optional[Dict]:
        """Close a position with a market order"""
        position = self.positions.pop(symbol, None)
        if not position:
            logger.warning("⚠️  No position found for %s", symbol)
            return None

        try:
            # Cancel stop loss if exists
            if position.stop_loss_order_id:
                self._cancel_order(position.stop_loss_order_id)

            # Place closing order
            close_side = "SELL" if position.side == "BUY" else "BUY"
            close_order_id = self._place_order(
                symbol=symbol,
                side=close_side,
                quantity=position.quantity,
                order_type="MARKET",
            )

            if not close_order_id:
                logger.error("❌ Failed to close position for %s", symbol)
                return None

            multiplier = Decimal("1") if position.side == "BUY" else Decimal("-1")
            pnl = multiplier * (price - position.entry_price) * Decimal(position.quantity)
            self.daily_pnl += pnl

            trade = {
                "symbol": symbol,
                "side": position.side,
                "quantity": position.quantity,
                "entry_price": float(position.entry_price),
                "exit_price": float(price),
                "pnl": float(pnl),
                "pnl_percent": float((pnl / (position.entry_price * position.quantity)) * 100),
                "reason": reason,
                "entry_time": position.entry_time.isoformat(),
                "exit_time": datetime.now().isoformat(),
                "order_id": position.order_id,
                "close_order_id": close_order_id,
            }

            self.trade_log.append(trade)
            logger.info(
                f"✅ Position closed: {symbol} | PnL: ₹{pnl} ({trade['pnl_percent']:.2f}%)"
            )
            return trade

        except Exception as exc:
            logger.error("❌ Position close failed: %s", exc)
            return None

    def update_position_price(self, symbol: str, current_price: Decimal) -> None:
        """Update position with current price and check targets/stops"""
        position = self.positions.get(symbol)
        if not position:
            return

        # Check if target hit
        if position.target_price and current_price >= position.target_price:
            logger.info(
                f"🎯 Target hit for {symbol}! Current: ₹{current_price}, Target: ₹{position.target_price}"
            )
            self.close(symbol, current_price, reason="target_hit")

        # Check if stop loss hit
        if position.stop_loss_price and current_price <= position.stop_loss_price:
            logger.info(
                f"⛔ Stop loss hit for {symbol}! Current: ₹{current_price}, SL: ₹{position.stop_loss_price}"
            )
            self.close(symbol, current_price, reason="stop_loss_hit")

    def _place_order(
        self,
        symbol: str,
        side: str,
        quantity: int,
        order_type: str = "MARKET",
        price: Optional[Decimal] = None,
        parent_order_id: Optional[str] = None,
    ) -> Optional[str]:
        """Place an order via Zerodha Kite API"""
        try:
            payload = {
                "tradingsymbol": symbol,
                "exchange": "NSE",
                "transaction_type": side,
                "order_type": order_type,
                "quantity": str(quantity),
                "product": "MIS",  # Intraday
            }

            if price:
                payload["price"] = str(price)
            if parent_order_id:
                payload["parent_order_id"] = parent_order_id

            resp = requests.post(
                f"{self.base_url}/orders/regular",
                data=payload,
                headers=self._headers(),
                timeout=10,
            )
            resp.raise_for_status()
            data = resp.json()

            if data.get("status") == "success":
                order_id = data.get("data", {}).get("order_id")
                logger.debug(f"Order {order_id} placed: {symbol} {side} x{quantity}")
                return order_id
            else:
                logger.error(f"Order failed: {data}")
                return None

        except Exception as exc:
            logger.error(f"Kite API order error: {exc}")
            return None

    def _cancel_order(self, order_id: str) -> bool:
        """Cancel an order via Zerodha Kite API"""
        try:
            resp = requests.delete(
                f"{self.base_url}/orders/{order_id}",
                headers=self._headers(),
                timeout=10,
            )
            resp.raise_for_status()
            logger.debug(f"Order {order_id} cancelled")
            return True
        except Exception as exc:
            logger.warning(f"Cancel order failed: {exc}")
            return False

    def get_positions(self) -> Dict[str, LivePosition]:
        """Return all open positions"""
        return dict(self.positions)

    def get_daily_pnl(self) -> Decimal:
        """Return daily P&L"""
        return self.daily_pnl

    def get_trade_history(self) -> List[Dict]:
        """Return closed trades"""
        return list(self.trade_log)
