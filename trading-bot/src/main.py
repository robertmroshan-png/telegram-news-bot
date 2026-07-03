import asyncio
import json
import logging
import signal as _sig
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from src.utils.logger import setup_logger
from src.utils.db import init_db, insert_signal
from src.core.signal_generator import SignalGenerator
from src.core.paper_trader import PaperTrader
from src.core.live_trader import LiveTrader
from src.notifications.telegram_service import TelegramService
from src.notifications.telegram_bot import run_bot, set_paper_trader
from config.settings import settings

DEFAULT_SYMBOLS = [
    # Top 20 NSE stocks for better signal generation
    "RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK",
    "SBIN", "ITC", "AXISBANK", "LT", "KOTAKBANK",
    "WIPRO", "MARUTI", "BAJFINANCE", "TITAN", "SUNPHARMA",
    "ULTRACEMCO", "NESTLEIND", "POWERGRID", "NTPC", "ONGC",
]
SCAN_INTERVAL_SEC = 30  # 30 seconds (for ~10 signals/day)


def _persist(signal: dict) -> None:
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


async def scanner_loop(gen: SignalGenerator, trader: PaperTrader, telegram: TelegramService) -> None:
    log = logging.getLogger(__name__)
    log.info("Scanner loop starting; symbols=%s interval=%ss", DEFAULT_SYMBOLS, SCAN_INTERVAL_SEC)
    while True:
        for symbol in DEFAULT_SYMBOLS:
            try:
                signal = gen.evaluate(symbol)
                if not signal:
                    continue
                _persist(signal)
                telegram.send_trade_signal(signal)
                print(f"[SIGNAL] {signal['symbol']} {signal['action']} conf={signal['confidence']}")
            except Exception as exc:
                log.warning("evaluate %s failed: %s", symbol, exc)
        await asyncio.sleep(SCAN_INTERVAL_SEC)


async def main_async() -> None:
    setup_logger()
    init_db()
    log = logging.getLogger(__name__)

    gen = SignalGenerator()

    # Initialize appropriate trader based on mode
    if settings.is_live_trading:
        try:
            trader = LiveTrader()
            mode_emoji = "🔥"
        except ValueError as e:
            log.error(str(e))
            print("⚠️  Falling back to PAPER mode (Zerodha credentials not configured)")
            trader = PaperTrader()
            mode_emoji = "📋"
    else:
        trader = PaperTrader()
        mode_emoji = "📋"

    telegram = TelegramService()
    set_paper_trader(trader)

    print(f"{mode_emoji} Bot starting in {settings.trading_mode} mode | capital ₹{settings.capital:,.0f}")
    telegram.send(
        f"{mode_emoji} <b>Bot started</b> — {settings.trading_mode.upper()} mode\n"
        f"Capital: ₹{settings.capital:,.0f} | Scanning {len(DEFAULT_SYMBOLS)} symbols\n"
        f"Send /help for commands."
    )

    tasks = [
        asyncio.create_task(scanner_loop(gen, trader, telegram), name="scanner"),
    ]

    if settings.telegram_bot_token:
        tasks.append(asyncio.create_task(run_bot(), name="telegram_bot"))
        print("Telegram command bot enabled — send /help in your chat.")
    else:
        print("Telegram command bot disabled (no BOT_TOKEN).")

    loop = asyncio.get_running_loop()
    stop_event = asyncio.Event()

    def _stop(*_):
        stop_event.set()
        for t in tasks:
            t.cancel()

    loop.add_signal_handler(_sig.SIGINT, _stop)
    loop.add_signal_handler(_sig.SIGTERM, _stop)

    try:
        await asyncio.gather(*tasks, return_exceptions=True)
    finally:
        print("Bot stopped.")


def main() -> int:
    asyncio.run(main_async())
    return 0


if __name__ == "__main__":
    sys.exit(main())
