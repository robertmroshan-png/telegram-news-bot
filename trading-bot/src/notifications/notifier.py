from typing import Any, Dict

from config.settings import settings


def format_signal_message(signal: Dict[str, Any]) -> str:
    direction = "BUY" if str(signal.get("signal_type", "BUY")).upper() == "BUY" else "SELL"
    direction_emoji = "🚀" if direction == "BUY" else "🔴"
    lines = [
        f"{direction_emoji} {direction} SIGNAL",
        f"Symbol: {signal.get('symbol', 'N/A')}",
        f"Timeframe: {signal.get('timeframe', '-')}",
        f"Entry: {signal.get('entry', '-')}",
        f"Stop Loss: {signal.get('stop_loss', '-')}",
        f"Target: {signal.get('target', '-')}",
        f"Confidence: {signal.get('confidence', '-')}",
    ]
    reasons = signal.get("reasons", "")
    if reasons:
        lines.append("Reasons:")
        for reason in str(reasons).split("\n"):
            reason = reason.strip()
            if reason:
                lines.append(f"✅ {reason}")
    return "\n".join(lines)
