"""
Top 25 NSE Stocks — 45-day daily open/close + Bull/Bear trend analysis.
Run:  python scripts/top25_analysis.py
"""
from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import pandas as pd
import yfinance as yf

TOP_25_SYMBOLS = [
    "RELIANCE", "TCS", "HDFCBANK", "INFY", "ICICIBANK",
    "SBIN", "ITC", "AXISBANK", "LT", "KOTAKBANK",
    "WIPRO", "BAJFINANCE", "MARUTI", "TATAMOTORS", "TITAN",
    "SUNPHARMA", "ULTRACEMCO", "NESTLEIND", "POWERGRID", "NTPC",
    "ONGC", "BHARTIARTL", "ADANIENT", "HINDUNILVR", "ASIANPAINT",
]

DAYS = 45


def fetch(symbol: str) -> pd.DataFrame:
    df = yf.download(
        f"{symbol}.NS",
        period=f"{DAYS}d",
        interval="1d",
        auto_adjust=True,
        progress=False,
    )
    if df.empty:
        return pd.DataFrame()
    if isinstance(df.columns, pd.MultiIndex):
        df.columns = df.columns.get_level_values(0)
    df.columns = [c.lower() for c in df.columns]
    df.index = pd.to_datetime(df.index).date
    return df[["open", "close"]].dropna()


def trend(df: pd.DataFrame) -> str:
    """Bull if close > 20-day SMA and last close > first close, else Bear."""
    if len(df) < 5:
        return "UNKNOWN"
    sma20 = df["close"].rolling(min(20, len(df))).mean().iloc[-1]
    last_close = df["close"].iloc[-1]
    first_close = df["close"].iloc[0]
    if last_close > sma20 and last_close > first_close:
        return "BULL"
    elif last_close < sma20 and last_close < first_close:
        return "BEAR"
    return "NEUTRAL"


def change_pct(df: pd.DataFrame) -> float:
    if len(df) < 2:
        return 0.0
    return round((df["close"].iloc[-1] - df["close"].iloc[0]) / df["close"].iloc[0] * 100, 2)


def run():
    print(f"\n{'='*72}")
    print(f"  TOP 25 NSE STOCKS — Last {DAYS} Days  (Yahoo Finance / ~15 min delay)")
    print(f"{'='*72}")
    print(f"{'#':<3} {'Symbol':<14} {'First Open':>11} {'Last Close':>11} {'Change%':>8}  Trend")
    print(f"{'-'*72}")

    summary = []
    for sym in TOP_25_SYMBOLS:
        try:
            df = fetch(sym)
            if df.empty:
                print(f"     {sym:<14} {'N/A':>11} {'N/A':>11} {'N/A':>8}  --")
                continue
            first_open  = round(df["open"].iloc[0], 2)
            last_close  = round(df["close"].iloc[-1], 2)
            chg         = change_pct(df)
            tr          = trend(df)
            summary.append((sym, first_open, last_close, chg, tr, df))
        except Exception as exc:
            print(f"     {sym:<14}  ERROR: {exc}")

    # Sort by % change descending
    summary.sort(key=lambda x: x[3], reverse=True)

    bulls, bears = 0, 0
    for i, (sym, fo, lc, chg, tr, _) in enumerate(summary, 1):
        arrow = "↑" if chg >= 0 else "↓"
        trend_label = f"🐂 BULL" if tr == "BULL" else ("🐻 BEAR" if tr == "BEAR" else "➡ NEUTRAL")
        print(f"{i:<3} {sym:<14} {fo:>11,.2f} {lc:>11,.2f} {chg:>+7.2f}%  {arrow} {trend_label}")
        if tr == "BULL":
            bulls += 1
        elif tr == "BEAR":
            bears += 1

    print(f"\n{'='*72}")
    print(f"  Market Sentiment: {bulls} BULL  |  {bears} BEAR  |  {len(summary)-bulls-bears} NEUTRAL")
    overall = "BULLISH" if bulls > bears else ("BEARISH" if bears > bulls else "MIXED")
    print(f"  Overall: {overall}")
    print(f"{'='*72}\n")

    # Also save to CSV
    rows = []
    for sym, fo, lc, chg, tr, df in summary:
        for date, row in df.iterrows():
            rows.append({
                "symbol": sym,
                "date": date,
                "open": round(row["open"], 2),
                "close": round(row["close"], 2),
                "trend": tr,
            })
    out_path = Path(__file__).parent.parent / "logs" / "top25_45days.csv"
    out_path.parent.mkdir(exist_ok=True)
    pd.DataFrame(rows).to_csv(out_path, index=False)
    print(f"  Full data saved → {out_path}")


if __name__ == "__main__":
    run()
