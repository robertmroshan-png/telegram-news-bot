"""
Market scanner - scans symbols periodically for trade signals.
"""
from __future__ import annotations

import logging
from typing import Dict, List

from config.settings import settings
from src.data.zerodha_client import ZerodhaDataSource
from src.strategies.zerodha_strategy import ZerodhaAIStrategies
from src.utils.logger import setup_logger

logger = logging.getLogger(__name__)


class MarketScanner:
    def __init__(self, symbols: List[str] | None = None):
        setup_logger()
        self.symbols = symbols or []
        self.kite = ZerodhaDataSource(settings.kite_api_key, settings.kite_access_token)
        self.strategies = ZerodhaAIStrategies()
        self.scan_interval_minutes = 5

    def scan(self) -> List[Dict]:
        signals: List[Dict] = []
        if not self.symbols:
            return signals

        for symbol in self.symbols:
            try:
                signal = self.strategies.analyze_ticker(symbol)
                if signal and signal.get("overall_signal", {}).get("confidence", 0) >= settings.min_confidence:
                    signals.append(signal)
            except Exception as exc:
                logger.warning("scan error %s: %s", symbol, exc)
        return signals
