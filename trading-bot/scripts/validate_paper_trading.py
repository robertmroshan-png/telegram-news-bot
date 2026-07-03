"""
Paper Trading Validation - End-to-end simulation
Paper trades with rule-generated signals to validate the full bot loop.
"""
import logging
import sys
from datetime import datetime
from decimal import Decimal
from pathlib import Path

root = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root))


def main() -> int:
    from src.utils.logger import setup_logger
    from src.utils.db import init_db
    from src.core.paper_trader import PaperTrader

    setup_logger()
    init_db()
    trader = PaperTrader()

    print("Paper trading validation started")
    steps = 10
    symbol = "RELIANCE"
    price = 2500.0

    for step in range(steps):
        signal = {
            "symbol": symbol,
            "action": "BUY",
            "confidence": 85.0,
            "reasons": ["Rule engine validated"],
            "entry": price,
            "stop_loss": price - 20,
            "target": price + 40,
            "risk_reward": 2.0,
        }
        pos = trader.open(signal, now=datetime.now())
        if pos:
            print(f"Step {step+1}: opened BUY {symbol} qty={pos.quantity} @ {price}")
        price += 5
        for sym in list(trader.positions.keys()):
            exits = trader.update_positions({sym: Decimal(str(price))})
            for ex in exits:
                print(f"Step {step+1}: closed {sym} pnl={ex.get('unrealized_pnl', 0):.2f}")

    print(
        f"Validation complete: trades={len(trader.trade_log)}, "
        f"realized_pnl={sum(t['pnl'] for t in trader.trade_log):.2f}"
    )
    for sym in list(trader.positions.keys()):
        trade = trader.close(sym, Decimal(str(price)), reason="end_of_validation")
        if trade:
            print(f"Final close {sym}: pnl={trade['pnl']:.2f}")
    print(
        f"After final close: trades={len(trader.trade_log)}, "
        f"realized_pnl={sum(t['pnl'] for t in trader.trade_log):.2f}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
