"""
Telegram Service - Sends BUY/SELL alerts and status updates.
"""
from __future__ import annotations

import json
import logging
import time
from typing import Any, Dict, Optional

import requests

from config.settings import settings

logger = logging.getLogger(__name__)


class TelegramService:
    def __init__(self) -> None:
        self.token = settings.telegram_bot_token
        self.chat_id = settings.telegram_chat_id
        self.enabled = bool(self.token and self.chat_id)

    def send(self, text: str) -> bool:
        if not self.enabled:
            logger.info("[telegram disabled] %s", text)
            return False
        url = f"https://api.telegram.org/bot{self.token}/sendMessage"
        try:
            response = requests.post(
                url,
                json={
                    "chat_id": self.chat_id,
                    "text": text,
                    "parse_mode": "HTML",
                    "disable_web_page_preview": True,
                },
                timeout=10,
            )
            response.raise_for_status()
            return True
        except Exception as exc:
            logger.warning("Telegram send failed: %s", exc)
            return False

    def format_trade_signal(self, signal: Dict[str, Any]) -> str:
        action = str(signal.get("action", "HOLD")).upper()
        symbol = str(signal.get("symbol", "N/A")).upper()
        confidence = signal.get("confidence", 0)
        indicators = signal.get("indicators", {})
        price = indicators.get("close") or indicators.get("last_price", 0)
        if action == "BUY":
            prefix = "🚀 <b>BUY SIGNAL</b>"
        elif action == "SELL":
            prefix = "🔴 <b>SELL SIGNAL</b>"
        else:
            prefix = "⏳ <b>HOLD</b>"
        lines = [
            prefix,
            f"Symbol: <b>{symbol}</b>",
            f"Price: {float(price):.2f}",
            f"Confidence: {confidence}/100",
        ]
        reasons = signal.get("reasons")
        if reasons:
            lines.append("Reasons:")
            for reason in reasons:
                lines.append(f"• {reason}")
        return "\n".join(lines)

    def send_trade_signal(self, signal: Dict[str, Any]) -> bool:
        text = self.format_trade_signal(signal)
        logger.info("Sending signal for %s", signal.get("symbol"))
        return self.send(text)
