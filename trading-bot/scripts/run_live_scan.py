import logging
import sys
import time
from pathlib import Path

root = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root))


def is_market_open() -> bool:
    from datetime import datetime
    import pytz

    tz = pytz.timezone("Asia/Kolkata")
    now = datetime.now(tz)
    start = now.replace(hour=9, minute=15, second=0, microsecond=0)
    end = now.replace(hour=15, minute=30, second=0, microsecond=0)
    return start <= now <= end


def main() -> int:
    from config.settings import settings
    from src.utils.logger import setup_logger
    from src.core.signal_generator import SignalGenerator
    from src.core.paper_trader import PaperTrader
    from src.notifications.telegram_service import TelegramService
    from src.utils.db import init_db, insert_signal

    setup_logger()
    init_db()
    scanner = SignalGenerator()
    trader = PaperTrader()
    telegram = TelegramService()
    symbols = ["RELIANCE", "TCS", "INFY", "NIFTY", "BANKNIFTY"]
    scan_interval = 300  # 5 minutes

    logging.getLogger(__name__).info(
        "Live scanner started in %s mode", settings.trading_mode
    )
    print(
        f"Live scanner started in {settings.trading_mode} mode. "
        f"Scanning {len(symbols)} symbols every {scan_interval//60} minutes."
    )

    try:
        while True:
            if not is_market_open():
                print("Market closed. Sleeping 60s...")
                time.sleep(60)
                continue
            if trader.hit_daily_loss():
                msg = "Daily loss limit hit. Stopping new trades."
                logging.getLogger(__name__).warning(msg)
                print(msg)
                telegram.send(msg)
                time.sleep(scan_interval)
                continue
            print("\n=== Market scan started ===")
            for symbol in symbols:
                signal = scanner.evaluate(symbol)
                if not signal:
                    continue
                insert_signal(signal)
                text = (
                    f"📡 <b>ALERT</b>\n"
                    f"Symbol: <b>{symbol}</b>\n"
                    f"Action: <b>{signal['action']}</b>\n"
                    f"Confidence: {signal['confidence']}/100\n"
                    f"Reasons:\n" + "\n".join(f"• {r}" for r in signal.get("reasons", []))
                )
                sent = telegram.send(text)
                print(f"Signal: {symbol} {signal['action']} confidence={signal['confidence']} telegram={'sent' if sent else 'disabled'}")
            print("Scan complete. Sleeping %ss..." % scan_interval)
            time.sleep(scan_interval)
    except KeyboardInterrupt:
        print("\nScanner stopped.")
        return 0


if __name__ == "__main__":
    raise SystemExit(main())
