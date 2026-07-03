import requests
import yfinance as yf
import logging
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

class DataFetcher:
    @staticmethod
    def fetch_weather(city):
        try:
            # Using Open-Meteo free API (no key needed)
            response = requests.get(f'https://geocoding-api.open-meteo.com/v1/search?name={city}&count=1&language=en&format=json')
            geo_data = response.json()

            if not geo_data['results']:
                return None

            location = geo_data['results'][0]
            lat, lon = location['latitude'], location['longitude']

            # Get forecast for tomorrow
            weather_response = requests.get(
                f'https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=auto&forecast_days=2'
            )
            weather_data = weather_response.json()

            tomorrow_data = weather_data['daily']
            tomorrow_idx = 1

            temp_max = tomorrow_data['temperature_2m_max'][tomorrow_idx]
            temp_min = tomorrow_data['temperature_2m_min'][tomorrow_idx]
            rain_prob = tomorrow_data['precipitation_probability_max'][tomorrow_idx]
            precip = tomorrow_data['precipitation_sum'][tomorrow_idx]

            rain_text = "☔ carry an umbrella" if rain_prob > 40 else "☀️ nice and clear"

            return {
                'city': city,
                'temp_max': temp_max,
                'temp_min': temp_min,
                'rain_probability': rain_prob,
                'precipitation': precip,
                'advice': rain_text
            }
        except Exception as e:
            logger.error(f"Error fetching weather for {city}: {e}")
            return None

    @staticmethod
    def fetch_markets():
        try:
            # Indian markets
            nifty = yf.Ticker('^NSEI')
            nifty_data = nifty.history(period='1d')
            nifty_close = nifty_data['Close'].iloc[-1] if len(nifty_data) > 0 else None

            sensex = yf.Ticker('^BSESN')
            sensex_data = sensex.history(period='1d')
            sensex_close = sensex_data['Close'].iloc[-1] if len(sensex_data) > 0 else None

            # US markets
            sp500 = yf.Ticker('^GSPC')
            sp500_data = sp500.history(period='1d')
            sp500_close = sp500_data['Close'].iloc[-1] if len(sp500_data) > 0 else None

            # Crypto
            btc = yf.Ticker('BTC-USD')
            btc_data = btc.history(period='1d')
            btc_price = btc_data['Close'].iloc[-1] if len(btc_data) > 0 else None

            # Commodities
            gold = yf.Ticker('GC=F')
            gold_data = gold.history(period='1d')
            gold_price = gold_data['Close'].iloc[-1] if len(gold_data) > 0 else None

            # Currency pairs
            usd_inr = yf.Ticker('USDINR=X')
            usd_inr_data = usd_inr.history(period='1d')
            usd_inr_rate = usd_inr_data['Close'].iloc[-1] if len(usd_inr_data) > 0 else None

            chf_inr = yf.Ticker('CHFINR=X')
            chf_inr_data = chf_inr.history(period='1d')
            chf_inr_rate = chf_inr_data['Close'].iloc[-1] if len(chf_inr_data) > 0 else None

            return {
                'nifty': f"{nifty_close:.2f}" if nifty_close else "N/A",
                'sensex': f"{sensex_close:.2f}" if sensex_close else "N/A",
                'sp500': f"{sp500_close:.2f}" if sp500_close else "N/A",
                'bitcoin': f"${btc_price:,.0f}" if btc_price else "N/A",
                'gold': f"${gold_price:.2f}" if gold_price else "N/A",
                'usd_inr': f"{usd_inr_rate:.2f}" if usd_inr_rate else "N/A",
                'chf_inr': f"{chf_inr_rate:.2f}" if chf_inr_rate else "N/A"
            }
        except Exception as e:
            logger.error(f"Error fetching markets: {e}")
            return None

    @staticmethod
    def get_interesting_fact():
        facts = [
            "💡 Did you know? Switzerland has more than 1,500 lakes — more than any other country in Europe.",
            "💡 Fun fact: The average Swiss person eats 12 kg of cheese per year!",
            "💡 Interesting: The world's first commercial high-speed train was launched in Japan in 1964.",
            "💡 Science fact: Honey never spoils — archaeologists found 3,000-year-old honey in Egyptian tombs that was still edible.",
            "💡 Tech fact: The first webcam was created to monitor a coffee pot at MIT.",
        ]
        from datetime import datetime
        idx = datetime.now().day % len(facts)
        return facts[idx]
