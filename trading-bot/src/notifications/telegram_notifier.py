"""
Telegram notifier for the AI trading bot.
"""
from __future__ import annotations

import logging
from typing import Optional

import requests

from config.settings import settings

logger = logging.getLogger(__name__)


class TelegramNotifier:
    def __init__(self) -> None:
        self.bot_token = settings.telegram_bot_token
        self.chat_id = settings.telegram_chat_id
        self.enabled = bool(self.bot_token and self.chat_id)

    def send(self, text: str) -> bool:
        if not self.enabled:
            logger.info("[Telegram disabled] %s", text)
            return False
        url = f"https://api.telegram.org/bot{self.bot_token}/sendMessage"
        payload = {
            "chat_id": self.chat_id,
            "text": text,
            "parse_mode": "HTML",
            "disable_web_page_preview": True,
        }
        try:
            response = requests.post(url, json=payload, timeout=10)
            data = response.json()
            if not data.get("ok"):
                logger.warning("Telegram send failed: %s", data)
                return False
            return True
        except requests.RequestException as exc:
            logger.warning("Telegram send error : %s", exc)
            return False
