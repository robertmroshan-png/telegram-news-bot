"""
Manually generate and send trading signals for top 5 day trading stocks.
Run: python scripts/send_top_signals.py
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from src.utils.db import init_db, insert_signal
from src.notifications.telegram_service import TelegramService
from src.core.signal_generator import SignalGenerator
import json

# Top 5 stocks for day trading
TOP_STOCKS = ["ADANIENT", "ASIANPAINT", "ICICIBANK", "BAJFINANCE", "MARUTI"]

def send_top_signals():
    init_db()
    gen = SignalGenerator()
    telegram = TelegramService()
    
    print("\n🚀 Generating signals for top 5 day trading stocks...\n")
    
    for symbol in TOP_STOCKS:
        try:
            signal = gen.evaluate(symbol)
            if signal:
                # Persist signal
                indicators = signal.get("indicators") or {}
                row = {
                    "symbol": signal["symbol"],
                    "exchange": "NSE",
                    "signal_type": signal["action"],
                    "timeframe": signal.get("timeframe", "15minute"),
                    "entry": indicators.get("close"),
                    "stop_loss": (signal.get("extra") or {}).get("stop_loss"),
                    "target": (signal.get("extra") or {}).get("target"),
                    "confidence": signal["confidence"],
                    "risk_reward": (signal.get("extra") or {}).get("risk_reward"),
                    "reasons": "\n".join(signal.get("reasons") or []),
                    "indicator_values": json.dumps(indicators, default=str),
                    "extra": signal.get("extra") or {},
                }
                insert_signal(row)
                
                # Send via Telegram
                telegram.send_trade_signal(signal)
                print(f"✅ {signal['symbol']} {signal['action']} | confidence {signal['confidence']:.0f}%")
            else:
                print(f"⏳ {symbol} — no signal at this time")
        except Exception as e:
            print(f"❌ {symbol} — error: {e}")
    
    print("\n✅ Done! Check your Telegram for signals.")

if __name__ == "__main__":
    send_top_signals()
