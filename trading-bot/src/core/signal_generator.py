"""
Signal Generator - Combines indicators and AI decisions into trading signals.
"""
from __future__ import annotations

import logging
from typing import Any, Dict, List, Optional

import pandas as pd

from config.settings import settings
from src.core.ai_engine import AIDecisionEngine
from src.core.market_data import MarketDataService
from src.indicators.engine import calculate_indicators
from src.utils.logger import setup_logger

logger = logging.getLogger(__name__)


class SignalGenerator:
    def __init__(self) -> None:
        setup_logger()
        self.ai = AIDecisionEngine()
        self.market = MarketDataService()

    def evaluate(self, symbol: str) -> Optional[Dict[str, Any]]:
        try:
            df = self.market.get_historical(symbol=symbol, interval="15minute", days=30)
            if df.empty or len(df) < 20:
                return None
            indicators = calculate_indicators(df, "15minute")
            quote = self.market.get_quote([symbol])
            context = {
                "is_market_open": True,
                "quote": quote.get(symbol, {}),
                "exchange": "NSE",
            }
            decision = self.ai.analyze(symbol, indicators, context)
            action = str(decision.get("action", "HOLD")).upper()
            if action not in ["BUY", "SELL"]:
                return None
            confidence = float(decision.get("confidence", 0))
            if confidence < max(1.0, settings.min_confidence * 100):
                return None
            signal = {
                "symbol": symbol,
                "action": action,
                "confidence": confidence,
                "reasons": decision.get("reasons", []),
                "indicators": indicators,
                "timeframe": "15minute",
                "extra": {
                    "stop_loss": decision.get("stop_loss"),
                    "target": decision.get("target"),
                    "risk_reward": decision.get("risk_reward"),
                },
            }
            logger.info("Signal: %s %s confidence=%s", symbol, action, confidence)
            return signal
        except Exception as exc:
            logger.warning("evaluate failed for %s: %s", symbol, exc)
            return None

    def scan_symbols(self, symbols: List[str]) -> List[Dict[str, Any]]:
        results: List[Dict[str, Any]] = []
        for symbol in symbols:
            signal = self.evaluate(symbol)
            if signal:
                results.append(signal)
        return results
