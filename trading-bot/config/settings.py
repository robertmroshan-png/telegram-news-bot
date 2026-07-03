from __future__ import annotations

import os
from dataclasses import dataclass, field
from pathlib import Path
from typing import List

try:
    from dotenv import load_dotenv
    load_dotenv(Path(__file__).resolve().parents[1] / ".env")
except ImportError:
    pass


@dataclass(frozen=True)
class Settings:
    kite_api_key: str = field(default_factory=lambda: os.getenv("KITE_API_KEY", ""))
    kite_access_token: str = field(
        default_factory=lambda: os.getenv("KITE_ACCESS_TOKEN", "")
    )
    kite_api_secret: str = field(
        default_factory=lambda: os.getenv("KITE_API_SECRET", "")
    )
    kite_user_id: str = field(default_factory=lambda: os.getenv("KITE_USER_ID", ""))
    kite_password: str = field(default_factory=lambda: os.getenv("KITE_PASSWORD", ""))
    kite_pin: str = field(default_factory=lambda: os.getenv("KITE_PIN", ""))
    telegram_bot_token: str = field(
        default_factory=lambda: os.getenv("TELEGRAM_BOT_TOKEN", "")
    )
    telegram_chat_id: str = field(
        default_factory=lambda: os.getenv("TELEGRAM_CHAT_ID", "")
    )
    ollama_url: str = field(
        default_factory=lambda: os.getenv("OLLAMA_URL", "http://localhost:11434")
    )
    ollama_model: str = field(
        default_factory=lambda: os.getenv("OLLAMA_MODEL", "qwen3:8b")
    )
    trading_mode: str = field(default_factory=lambda: os.getenv("TRADING_MODE", "paper"))
    capital: float = field(default_factory=lambda: float(os.getenv("CAPITAL", "25000")))
    max_risk_per_trade_pct: float = field(
        default_factory=lambda: float(os.getenv("MAX_RISK_PER_TRADE", "1"))
    )
    max_daily_loss_pct: float = field(
        default_factory=lambda: float(os.getenv("MAX_DAILY_LOSS", "2"))
    )
    max_trades_per_day: int = field(
        default_factory=lambda: int(os.getenv("MAX_TRADES_PER_DAY", "5"))
    )
    max_open_positions: int = field(
        default_factory=lambda: int(os.getenv("MAX_OPEN_POSITIONS", "2"))
    )
    min_confidence: float = field(
        default_factory=lambda: float(os.getenv("MIN_CONFIDENCE", "0.65"))
    )
    risk_reward_ratio: float = field(
        default_factory=lambda: float(os.getenv("RISK_REWARD_RATIO", "2"))
    )
    market_start_hour: int = 9
    market_start_minute: int = 15
    market_end_hour: int = 15
    market_end_minute: int = 30
    timezone: str = "Asia/Kolkata"

    @property
    def is_paper_trading(self) -> bool:
        return (self.trading_mode or "").lower() == "paper"

    @property
    def is_live_trading(self) -> bool:
        return (self.trading_mode or "").lower() == "live"


settings = Settings()
