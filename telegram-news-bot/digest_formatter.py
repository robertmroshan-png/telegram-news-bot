from datetime import datetime
from summarizer import NewsSummarizer
from data_fetcher import DataFetcher
import logging

logger = logging.getLogger(__name__)

class DigestFormatter:
    @staticmethod
    def format_digest(news_data, weather_cities):
        today = datetime.now().strftime('%A, %d %B %Y')
        digest = f"📰 Your World Today — {today}\n\n"

        # World News
        digest += "🌍 TOP WORLD NEWS\n"
        if news_data.get('world'):
            for i, article in enumerate(news_data['world'][:5], 1):
                summary = NewsSummarizer.summarize_headline(article['headline'], article.get('summary', ''))
                source = article.get('source', 'Unknown')
                url = article.get('url', '')
                digest += f"{i}. {summary}\n[{source}]\n\n"
        else:
            digest += "No major world news today.\n\n"

        # Swiss News
        digest += "🇨🇭 SWITZERLAND TODAY\n"
        if news_data.get('swiss'):
            for i, article in enumerate(news_data['swiss'][:5], 1):
                summary = NewsSummarizer.summarize_headline(article['headline'], article.get('summary', ''))
                source = article.get('source', 'Unknown')
                digest += f"{i}. {summary}\n[{source}]\n\n"
        else:
            digest += "Quiet day in Switzerland.\n\n"

        # Tech News
        digest += "💻 TECHNOLOGY & AI\n"
        if news_data.get('tech'):
            for i, article in enumerate(news_data['tech'][:4], 1):
                summary = NewsSummarizer.summarize_headline(article['headline'], article.get('summary', ''))
                source = article.get('source', 'Unknown')
                digest += f"{i}. {summary}\n[{source}]\n\n"
        else:
            digest += "No new tech stories.\n\n"

        # Markets Snapshot
        digest += "💰 MARKETS SNAPSHOT\n"
        markets = DataFetcher.fetch_markets()
        if markets:
            digest += f"📈 India: NIFTY {markets.get('nifty', 'N/A')} | SENSEX {markets.get('sensex', 'N/A')}\n"
            digest += f"🇺🇸 US: S&P 500 {markets.get('sp500', 'N/A')}\n"
            digest += f"₿ Bitcoin {markets.get('bitcoin', 'N/A')} | Gold {markets.get('gold', 'N/A')}\n"
            digest += f"💱 USD/INR {markets.get('usd_inr', 'N/A')} | CHF/INR {markets.get('chf_inr', 'N/A')}\n\n"
        else:
            digest += "Markets data unavailable.\n\n"

        # Weather
        digest += "🌦️ WEATHER TOMORROW\n"
        for city in weather_cities:
            weather = DataFetcher.fetch_weather(city)
            if weather:
                digest += f"{city}: {weather['temp_min']:.0f}°–{weather['temp_max']:.0f}°C, {weather['rain_probability']:.0f}% chance of rain. {weather['advice']}\n"
            else:
                digest += f"{city}: Weather data unavailable.\n"
        digest += "\n"

        # Good to Know
        digest += "📌 GOOD TO KNOW\n"
        digest += DataFetcher.get_interesting_fact() + "\n"
        digest += "Tomorrow is a great day to try something new!\n\n"

        # Closing
        digest += "😴 Sleep well, and see you tomorrow!\n"

        return digest

    @staticmethod
    def split_message(text, max_length=4096):
        """Split message if it exceeds Telegram's length limit."""
        if len(text) <= max_length:
            return [text]

        messages = []
        current = ""
        for line in text.split('\n'):
            if len(current) + len(line) + 1 > max_length:
                messages.append(current)
                current = line + '\n'
            else:
                current += line + '\n'
        if current:
            messages.append(current)
        return messages
