"""
Technical indicator calculations without pandas_ta dependency.
"""
from __future__ import annotations

import logging
from typing import Any, Dict

import numpy as np
import pandas as pd

logger = logging.getLogger(__name__)


def _last(series: pd.Series):
    valid = series.dropna()
    return None if valid.empty else float(valid.iloc[-1])


def calculate_indicators(df: pd.DataFrame, timeframe: str) -> Dict[str, Any]:
    if df.empty or len(df) < 5:
        return {"timeframe": timeframe}

    close = df["close"].astype(float)
    high = df["high"].astype(float)
    low = df["low"].astype(float)
    volume = df["volume"].astype(float)
    out: Dict[str, Any] = {"timeframe": timeframe}
    out["close"] = float(close.iloc[-1])

    out["ema_9"] = _last(close.ewm(span=9, adjust=False).mean())
    out["ema_20"] = _last(close.ewm(span=20, adjust=False).mean())
    out["ema_50"] = _last(close.ewm(span=50, adjust=False).mean())
    out["ema_200"] = _last(close.ewm(span=200, adjust=False).mean())

    delta = close.diff()
    up = delta.clip(lower=0)
    down = -delta.clip(upper=0)
    rs = up.ewm(alpha=1 / 14, adjust=False).mean() / down.ewm(alpha=1 / 14, adjust=False).mean()
    out["rsi_14"] = _last(100 - 100 / (1 + rs))

    ema12 = close.ewm(span=12, adjust=False).mean()
    ema26 = close.ewm(span=26, adjust=False).mean()
    macd_line = ema12 - ema26
    signal_line = macd_line.ewm(span=9, adjust=False).mean()
    out["macd"] = _last(macd_line)
    out["macd_signal"] = _last(signal_line)
    out["macd_hist"] = _last(macd_line - signal_line)

    tp = (high + low + close) / 3.0
    vwap_val = (tp * volume).cumsum().iloc[-1] / volume.cumsum().iloc[-1]
    out["vwap"] = float(vwap_val)

    tr1 = high - low
    tr2 = (high - close.shift(1)).abs()
    tr3 = (low - close.shift(1)).abs()
    tr = pd.concat([tr1, tr2, tr3], axis=1).max(axis=1)
    out["atr"] = _last(tr.ewm(alpha=1 / 14, adjust=False).mean())

    plus_dm = high.diff()
    minus_dm = -low.diff()
    plus_dm = plus_dm.where((plus_dm > minus_dm) & (plus_dm > 0), 0)
    minus_dm = minus_dm.where((minus_dm > plus_dm) & (minus_dm > 0), 0)
    tr_smooth = tr.ewm(alpha=1 / 14, adjust=False).mean()
    plus_di = 100 * plus_dm.ewm(alpha=1 / 14, adjust=False).mean() / tr_smooth
    minus_di = 100 * minus_dm.ewm(alpha=1 / 14, adjust=False).mean() / tr_smooth
    dx = 100 * (plus_di - minus_di).abs() / (plus_di + minus_di)
    out["adx"] = _last(dx.ewm(alpha=1 / 14, adjust=False).mean())
    out["plus_di"] = _last(plus_di)
    out["minus_di"] = _last(minus_di)

    sma = close.rolling(20).mean()
    std = close.rolling(20).std()
    out["bb_upper"] = _last(sma + 2 * std)
    out["bb_mid"] = _last(sma)
    out["bb_lower"] = _last(sma - 2 * std)

    lowest_low = low.rolling(14).min()
    highest_high = high.rolling(14).max()
    rsv = (close - lowest_low) / (highest_high - lowest_low) * 100
    out["stoch_k"] = _last(rsv.ewm(com=2, adjust=False).mean())
    out["stoch_d"] = _last(out["stoch_k"] if False else rsv) if False else None

    return out
