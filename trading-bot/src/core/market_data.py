"""
Market Data Service - Real NSE data via yfinance (free, ~15 min delay).
Falls back to Zerodha Kite API when credentials are configured.
"""
from __future__ import annotations

import datetime
import logging
from typing import Any, Dict, List

import pandas as pd
import requests
import yfinance as yf

from config.settings import settings

logger = logging.getLogger(__name__)

_INTERVAL_MAP = {
    "1minute":  "1m",
    "3minute":  "2m",
    "5minute":  "5m",
    "15minute": "15m",
    "30minute": "30m",
    "60minute": "60m",
}

_KITE_TOKENS = {
    "NIFTY":     "256265",
    "BANKNIFTY": "260105",
    "RELIANCE":  "738561",
    "TCS":       "2953217",
    "HDFCBANK":  "341249",
    "INFY":      "408065",
    "ICICIBANK": "1270529",
    "SBIN":      "779521",
    "ITC":       "424961",
    "AXISBANK":  "1510401",
    "LT":        "2939649",
    "KOTAKBANK": "492033",
    "WIPRO":     "969473",
    "BAJFINANCE":"225537",
    "MARUTI":    "2815745",
    "TATAMOTORS":"884737",
    "TITAN":     "897537",
    "SUNPHARMA": "857857",
    "ULTRACEMCO":"2952193",
    "NESTLEIND": "4598529",
    "POWERGRID": "3834113",
    "NTPC":      "2977281",
    "ONGC":      "633601",
    "BHARTIARTL":"2714625",
    "ADANIENT":  "25",
}


class MarketDataService:
    def __init__(self):
        self.api_key = settings.kite_api_key
        self.access_token = settings.kite_access_token
        self.base_url = "https://api.kite.trade"
        self.use_zerodha = bool(self.api_key and self.access_token)
        if self.use_zerodha:
            logger.info("MarketData: Zerodha Kite API (real-time)")
        else:
            logger.info("MarketData: Yahoo Finance / NSE (free, ~15 min delay)")

    # ------------------------------------------------------------------
    # Public API
    # ------------------------------------------------------------------

    def get_quote(self, symbols: List[str]) -> Dict[str, Any]:
        if self.use_zerodha:
            return self._kite_quote(symbols)
        return self._yf_quote(symbols)

    def get_historical(
        self,
        symbol: str,
        interval: str = "15minute",
        days: int = 30,
    ) -> pd.DataFrame:
        if self.use_zerodha:
            return self._kite_historical(symbol, interval, days)
        return self._yf_historical(symbol, interval, days)

    # ------------------------------------------------------------------
    # Yahoo Finance (free real NSE data)
    # ------------------------------------------------------------------

    def _yf_quote(self, symbols: List[str]) -> Dict[str, Any]:
        result: Dict[str, Any] = {}
        for symbol in symbols:
            try:
                info = yf.Ticker(f"{symbol}.NS").fast_info
                price = float(info.last_price or 0)
                result[symbol] = {
                    "last_price": price,
                    "volume": int(getattr(info, "three_month_average_volume", 0) or 0),
                    "average_price": price,
                    "buy_quantity": 0,
                    "sell_quantity": 0,
                }
            except Exception as exc:
                logger.warning("yf quote failed %s: %s", symbol, exc)
                result[symbol] = {"last_price": 0, "volume": 0, "average_price": 0,
                                  "buy_quantity": 0, "sell_quantity": 0}
        return result

    def _yf_historical(self, symbol: str, interval: str, days: int) -> pd.DataFrame:
        yf_interval = _INTERVAL_MAP.get(interval, "15m")
        # yfinance intraday data only available for last 60 days
        actual_days = min(days, 58)
        try:
            df = yf.download(
                f"{symbol}.NS",
                period=f"{actual_days}d",
                interval=yf_interval,
                auto_adjust=True,
                progress=False,
            )
            if df.empty:
                logger.warning("yfinance empty for %s", symbol)
                return pd.DataFrame()
            if isinstance(df.columns, pd.MultiIndex):
                df.columns = df.columns.get_level_values(0)
            df.columns = [c.lower() for c in df.columns]
            df.index = pd.to_datetime(df.index)
            df.index.name = "time"
            keep = [c for c in ["open", "high", "low", "close", "volume"] if c in df.columns]
            return df[keep].astype(float).dropna()
        except Exception as exc:
            logger.error("yf historical failed %s: %s", symbol, exc)
            return pd.DataFrame()

    # ------------------------------------------------------------------
    # Zerodha Kite API (real-time, requires paid subscription + daily login)
    # ------------------------------------------------------------------

    def _headers(self) -> Dict[str, str]:
        return {
            "Authorization": f"token {self.api_key}:{self.access_token}",
            "X-Kite-Version": "3",
        }

    def _kite_quote(self, symbols: List[str]) -> Dict[str, Any]:
        try:
            resp = requests.get(
                f"{self.base_url}/quote",
                params={"i": [f"NSE:{s}" for s in symbols]},
                headers=self._headers(),
                timeout=10,
            )
            resp.raise_for_status()
            return resp.json().get("data", {})
        except Exception as exc:
            logger.warning("Kite quote failed, falling back to yfinance: %s", exc)
            self.use_zerodha = False
            return self._yf_quote(symbols)

    def _kite_historical(self, symbol: str, interval: str, days: int) -> pd.DataFrame:
        to_date = datetime.datetime.now()
        from_date = to_date - datetime.timedelta(days=days)
        try:
            token = _KITE_TOKENS.get(symbol, "408065")
            resp = requests.get(
                f"{self.base_url}/instruments/historical/{token}/{interval}",
                params={"from": from_date.isoformat(), "to": to_date.isoformat()},
                headers=self._headers(),
                timeout=15,
            )
            resp.raise_for_status()
            candles = resp.json().get("data", {}).get("candles", [])
            df = pd.DataFrame(candles, columns=["time", "open", "high", "low", "close", "volume"])
            df["time"] = pd.to_datetime(df["time"])
            df.set_index("time", inplace=True)
            return df.astype(float)
        except Exception as exc:
            logger.warning("Kite historical failed, falling back to yfinance: %s", exc)
            self.use_zerodha = False
            return self._yf_historical(symbol, interval, days)
