import os
import sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(root))

from dotenv import load_dotenv
load_dotenv(root / ".env")

from config.settings import settings
from src.notifications.telegram_service import TelegramService


def main() -> int:
    telegram = TelegramService()
    print(
        f"Telegram enabled: {telegram.enabled} | "
        f"token_present={bool(settings.telegram_bot_token)} | "
        f"chat_id_present={bool(settings.telegram_chat_id)}"
    )
    if not telegram.enabled:
        print("Set TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in .env to send a test message.")
        return 0
    ok = telegram.send("✅ Trading bot Telegram setup successful!")
    print("Sent:" if ok else "Send failed:", ok)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
