import feedparser
import requests
import logging
from datetime import datetime
from config import Config
from database import NewsDatabase

logger = logging.getLogger(__name__)
db = NewsDatabase()

class NewsAggregator:
    @staticmethod
    def fetch_world_news():
        articles = []
        for feed_url in Config.WORLD_NEWS_FEEDS:
            try:
                feed = feedparser.parse(feed_url)
                for entry in feed.entries[:2]:
                    articles.append({
                        'headline': entry.get('title', 'No title'),
                        'source': feed.feed.get('title', 'Unknown Source'),
                        'url': entry.get('link', ''),
                        'summary': entry.get('summary', '')[:100],
                        'date': entry.get('published', datetime.now().isoformat())
                    })
            except Exception as e:
                logger.warning(f"Error fetching from {feed_url}: {e}")
        return articles[:5]

    @staticmethod
    def fetch_swiss_news():
        articles = []
        for feed_url in Config.SWISS_NEWS_FEEDS:
            try:
                feed = feedparser.parse(feed_url)
                for entry in feed.entries[:2]:
                    articles.append({
                        'headline': entry.get('title', 'No title'),
                        'source': feed.feed.get('title', 'Unknown Source'),
                        'url': entry.get('link', ''),
                        'summary': entry.get('summary', '')[:100],
                        'date': entry.get('published', datetime.now().isoformat())
                    })
            except Exception as e:
                logger.warning(f"Error fetching from {feed_url}: {e}")
        return articles[:5]

    @staticmethod
    def fetch_tech_news():
        articles = []
        for feed_url in Config.TECH_NEWS_FEEDS:
            try:
                feed = feedparser.parse(feed_url)
                for entry in feed.entries[:2]:
                    articles.append({
                        'headline': entry.get('title', 'No title'),
                        'source': feed.feed.get('title', 'Unknown Source'),
                        'url': entry.get('link', ''),
                        'summary': entry.get('summary', '')[:100],
                        'date': entry.get('published', datetime.now().isoformat())
                    })
            except Exception as e:
                logger.warning(f"Error fetching from {feed_url}: {e}")
        return articles[:4]

    @staticmethod
    def fetch_all_news():
        news_data = {
            'world': [],
            'swiss': [],
            'tech': []
        }

        if Config.ENABLE_WORLD_NEWS:
            news_data['world'] = NewsAggregator.fetch_world_news()
        if Config.ENABLE_SWISS_NEWS:
            news_data['swiss'] = NewsAggregator.fetch_swiss_news()
        if Config.ENABLE_TECH_NEWS:
            news_data['tech'] = NewsAggregator.fetch_tech_news()

        # Cache the news
        for section, articles in news_data.items():
            for article in articles:
                db.cache_news(
                    section=section,
                    headline=article['headline'],
                    summary=article['summary'],
                    source=article['source'],
                    url=article['url'],
                    date=article['date']
                )

        return news_data
