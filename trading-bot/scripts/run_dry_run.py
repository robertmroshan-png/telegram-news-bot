#!/usr/bin/env python3
import logging
import sys
import time
from pathlib import Path

root = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(root))

from config.settings import settings
from src.notifications.telegram_service import TelegramService
from src.core.signal_generator import SignalGenerator


def main() -> int:
    generator = SignalGenerator()
    symbols = ["RELIANCE"]
    telegram = TelegramService()
    print("Dry-run scan started")
    for symbol in symbols:
        signal = generator.evaluate(symbol)
        if signal:
            sent = telegram.send_trade_signal(signal)
            status = "sent" if sent else "logged"
            print(f"{symbol}: action={signal['action']} confidence={signal['confidence']} {status}")
        else:
            print(f"{symbol}: no signal")
    print("Dry-run scan complete")
    return 0


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    sys.exit(main())
