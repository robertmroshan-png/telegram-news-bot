"""
Rule-based fallback decision engine when Ollama is unavailable.
Returns BUY/SELL/HOLD decisions using conservative indicator rules.
"""
from __future__ import annotations

import logging
from typing import Any, Dict

import pandas as pd


logger = logging.getLogger(__name__)


class RuleDecisionEngine:
    def decide(self, symbol: str, indicators: Dict[str, Any]) -> Dict[str, Any]:
        try:
            close = float(indicators.get("close", 0) or 0)
            vwap = float(indicators.get("vwap", 0) or 0)
            ema9 = float(indicators.get("ema_9", 0) or 0)
            ema20 = float(indicators.get("ema_20", 0) or 0)
            rsi = float(indicators.get("rsi_14", 50) or 50)
            macd = float(indicators.get("macd", 0) or 0)
            macd_signal = float(indicators.get("macd_signal", 0) or 0)
            adx = float(indicators.get("adx", 0) or 0)

            bullish = (
                ema9 > ema20 and close > vwap and rsi >= 55 and rsi <= 70 and macd > macd_signal and adx > 25
            )
            bearish = (
                ema9 < ema20 and close < vwap and rsi <= 45 and macd < macd_signal and adx > 25
            )

            if bullish:
                confidence = min(99, int((80 + abs(rsi - 60) + abs(adx - 30)) // 2))
                return {
                    "action": "BUY",
                    "confidence": max(confidence, 82),
                    "reasons": [
                        "EMA 9 > EMA 20",
                        "Price above VWAP",
                        f"RSI = {rsi:.2f}",
                        "MACD bullish",
                        f"ADX = {adx:.2f}",
                    ],
                    "indicators": indicators,
                }

            if bearish:
                confidence = min(99, int((75 + abs(45 - rsi) + abs(adx - 30)) // 2))
                return {
                    "action": "SELL",
                    "confidence": max(confidence, 80),
                    "reasons": [
                        "EMA 9 < EMA 20",
                        "Price below VWAP",
                        f"RSI = {rsi:.2f}",
                        "MACD bearish",
                        f"ADX = {adx:.2f}",
                    ],
                    "indicators": indicators,
                }

            return {
                "action": "HOLD",
                "confidence": 50,
                "reasons": ["Weak or sideways setup"],
                "indicators": indicators,
            }
        except Exception as exc:
            logger.warning("rule decide failed: %s", exc)
            return {"action": "HOLD", "confidence": 0, "reasons": ["rule decode failed"], "indicators": indicators}
