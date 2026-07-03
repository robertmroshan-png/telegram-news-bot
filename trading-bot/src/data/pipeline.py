"""
Market data pipeline - Fetches data from Zerodha, calculates indicators, and prepares signals.
"""
import logging
from datetime import datetime, timedelta
from typing import Any, Dict, List

import pandas as pd

from src.data.zerodha_client import ZerodhaDataSource
from src.indicators.engine import calculate_indicators
from config.settings import settings

logger = logging.getLogger(__name__)


class MarketDataPipeline:
    def __init__(self):
        self.data_source = ZerodhaDataSource(
            settings.kite_api_key,
            settings.kite_access_token,
        )
        self.cache: Dict[str, Dict[str, pd.DataFrame]] = {}
        self.symbols: List[str] = []
        self.last_scan: Dict[str, datetime] = {}

    def load_instruments(self, exchange: str = "NSE") -> List[Dict]:
        return self.data_source.get_instruments(exchange=exchange)

    def get_historical_data(self, symbol: str, interval: str = "15minute", days: int = 30) -> pd.DataFrame:
        if symbol not in self.cache or interval not in self.cache[symbol]:
            return pd.DataFrame()
        return self.cache[symbol][interval]

    def fetch_and_update(self, symbol: str) -> Dict[str, Any]:
        if symbol not in self.cache:
            self.cache[symbol] = {}

        df_15 = self.data_source.get_historical_data(
            instrument_token=0,
            from_date=datetime.now() - timedelta(days=7),
            to_date=datetime.now(),
            interval="15minute",
        )
        self.cache[symbol]["15minute"] = df_15
        indicators_15 = calculate_indicators(df_15, "15minute") if not df_15.empty else {}

        df_1h = self.data_source.get_historical_data(
            instrument_token=0,
            from_date=datetime.now() - timedelta(days=30),
            to_date=datetime.now(),
            interval="hour",
        )
        self.cache[symbol]["hour"] = df_1h
        indicators_1h = calculate_indicators(df_1h, "hour") if not df_1h.empty else {}

        self.last_scan[symbol] = datetime.now()
        return {
            "symbol": symbol,
            "interval_15": indicators_15,
            "interval_1h": indicators_1h,
        }

    def should_scan(self, symbol: str, interval_minutes: int = 5) -> bool:
        last = self.last_scan.get(symbol)
        if last is None:
            return True
        return (datetime.now() - last).total_seconds() >= interval_minutes * 60

    def get_latest_indicators(self, symbol: str) -> Dict[str, Any]:
        if symbol not in self.cache:
            return {}
        latest = {}
        for timeframe, df in self.cache[symbol].items():
            if df.empty:
                continue
            latest[timeframe] = calculate_indicators(df, timeframe)
        return latest
