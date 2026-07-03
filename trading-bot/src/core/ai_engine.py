"""
AI Decision Engine - Uses local Ollama to analyze market data and generate BUY/SELL signals.
"""
from __future__ import annotations

import json
import logging
from typing import Any, Dict, List

import requests

from config.settings import settings
from src.core.rule_engine import RuleDecisionEngine

logger = logging.getLogger(__name__)
_rule_engine = RuleDecisionEngine()


class AIDecisionEngine:
    def __init__(self):
        self.base_url = settings.ollama_url.rstrip("/")
        self.model = settings.ollama_model
        self.enabled = bool(self.base_url and self.model)

    def analyze(self, symbol: str, indicators: Dict[str, Any], market_context: Dict[str, Any]) -> Dict[str, Any]:
        if not self.enabled:
            return _rule_engine.decide(symbol, indicators)

        prompt = self._build_prompt(symbol, indicators, market_context)
        try:
            response = requests.post(
                f"{self.base_url}/api/chat",
                json={
                    "model": self.model,
                    "messages": [
                        {"role": "system", "content": "You are a conservative trading assistant. Return JSON only."},
                        {"role": "user", "content": prompt},
                    ],
                    "stream": False,
                    "options": {"temperature": 0.1},
                },
                timeout=30,
            )
            response.raise_for_status()
            data = response.json()
            content = data.get("message", {}).get("content", "") or data.get("response", "")
            return self._parse_response(content)
        except requests.RequestException as exc:
            logger.warning("Ollama request failed: %s", exc)
            return _rule_engine.decide(symbol, indicators)

    def _build_prompt(self, symbol: str, indicators: Dict[str, Any], market_context: Dict[str, Any]) -> str:
        payload = {
            "symbol": symbol,
            "indicators": indicators,
            "market_context": market_context,
        }
        return (
            "You are a conservative Indian stock market trading assistant. "
            "Analyze the following technical data and return ONLY a JSON object with keys: "
            "`action` BUY/SELL/HOLD, `confidence` 0-100, `reasons` bullet reasons, "
            "`stop_loss` number, `target` number, `risk_reward` number. "
            "Rules: BUY only when RSI 55-70, MACD bullish, price above VWAP, ADX > 25. "
            "SELL only when opposite. Skip weak setups. Do not invent data.\n"
            f"{json.dumps(payload)}"
        )

    def _parse_response(self, content: str) -> Dict[str, Any]:
        start = content.find("{")
        end = content.rfind("}")
        if start != -1 and end != -1:
            try:
                parsed = json.loads(content[start : end + 1])
                if parsed.get("action") in {"BUY", "SELL"} and float(parsed.get("confidence", 0)) > 0:
                    return parsed
            except json.JSONDecodeError:
                pass
        return {"action": "HOLD", "confidence": 0, "reasons": ["parse failed"]}
