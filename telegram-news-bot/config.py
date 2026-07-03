import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    BOT_TOKEN = os.getenv('BOT_TOKEN')
    AUTHORIZED_USERS = [int(uid.strip()) for uid in os.getenv('AUTHORIZED_USERS', '').split(',')]
    ANTHROPIC_API_KEY = os.getenv('ANTHROPIC_API_KEY')

    DELIVERY_TIME = os.getenv('DELIVERY_TIME', '22:00')
    TIMEZONE = os.getenv('TIMEZONE', 'Europe/Zurich')
    WEATHER_CITIES = [city.strip() for city in os.getenv('WEATHER_CITIES', 'Zurich,New Delhi').split(',')]

    DATABASE_PATH = os.getenv('DATABASE_PATH', 'news_cache.db')

    ENABLE_WORLD_NEWS = os.getenv('ENABLE_WORLD_NEWS', 'true').lower() == 'true'
    ENABLE_SWISS_NEWS = os.getenv('ENABLE_SWISS_NEWS', 'true').lower() == 'true'
    ENABLE_TECH_NEWS = os.getenv('ENABLE_TECH_NEWS', 'true').lower() == 'true'
    ENABLE_MARKETS = os.getenv('ENABLE_MARKETS', 'true').lower() == 'true'
    ENABLE_WEATHER = os.getenv('ENABLE_WEATHER', 'true').lower() == 'true'
    ENABLE_SUMMARIZATION = os.getenv('ENABLE_SUMMARIZATION', 'true').lower() == 'true'

    LOG_LEVEL = os.getenv('LOG_LEVEL', 'INFO')

    # RSS Feeds
    WORLD_NEWS_FEEDS = [
        'https://feeds.reuters.com/reuters/topNews',
        'http://feeds.bbc.co.uk/news/rss.xml',
        'https://feeds.bloomberg.com/markets/news.rss',
    ]

    SWISS_NEWS_FEEDS = [
        'https://www.swissinfo.ch/api/feed/rss/en',
        'https://www.admin.ch/gov/en/news.rss.xml',
    ]

    TECH_NEWS_FEEDS = [
        'https://feeds.arstechnica.com/arstechnica/index',
        'https://www.theverge.com/rss/index.xml',
    ]

if not Config.BOT_TOKEN:
    raise ValueError("BOT_TOKEN not set in .env file")
if not Config.ANTHROPIC_API_KEY:
    raise ValueError("ANTHROPIC_API_KEY not set in .env file")
