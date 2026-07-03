import sqlite3
import json
from datetime import datetime
from config import Config

class NewsDatabase:
    def __init__(self):
        self.db_path = Config.DATABASE_PATH
        self.init_db()

    def init_db(self):
        with sqlite3.connect(self.db_path) as conn:
            conn.execute('''
                CREATE TABLE IF NOT EXISTS news_cache (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    section TEXT NOT NULL,
                    headline TEXT NOT NULL,
                    summary TEXT,
                    source TEXT,
                    url TEXT,
                    date TEXT,
                    fetch_date DATE
                )
            ''')
            conn.execute('''
                CREATE TABLE IF NOT EXISTS user_settings (
                    user_id INTEGER PRIMARY KEY,
                    delivery_time TEXT,
                    timezone TEXT,
                    weather_cities TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            conn.execute('''
                CREATE TABLE IF NOT EXISTS digest_log (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    user_id INTEGER,
                    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    digest_text TEXT
                )
            ''')
            conn.commit()

    def cache_news(self, section, headline, summary, source, url, date):
        today = datetime.now().strftime('%Y-%m-%d')
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                'INSERT INTO news_cache (section, headline, summary, source, url, date, fetch_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
                (section, headline, summary, source, url, date, today)
            )
            conn.commit()

    def get_today_news(self):
        today = datetime.now().strftime('%Y-%m-%d')
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.execute(
                'SELECT section, headline, summary, source, url FROM news_cache WHERE fetch_date = ? ORDER BY section',
                (today,)
            )
            return cursor.fetchall()

    def clear_old_cache(self, days=7):
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                'DELETE FROM news_cache WHERE fetch_date < date("now", "-' + str(days) + ' days")'
            )
            conn.commit()

    def get_user_settings(self, user_id):
        with sqlite3.connect(self.db_path) as conn:
            cursor = conn.execute(
                'SELECT delivery_time, timezone, weather_cities FROM user_settings WHERE user_id = ?',
                (user_id,)
            )
            row = cursor.fetchone()
            if row:
                return {
                    'delivery_time': row[0],
                    'timezone': row[1],
                    'weather_cities': row[2].split(',') if row[2] else []
                }
            return None

    def update_user_settings(self, user_id, delivery_time=None, timezone=None, weather_cities=None):
        with sqlite3.connect(self.db_path) as conn:
            existing = self.get_user_settings(user_id)
            if existing:
                conn.execute(
                    'UPDATE user_settings SET delivery_time = ?, timezone = ?, weather_cities = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?',
                    (
                        delivery_time or existing['delivery_time'],
                        timezone or existing['timezone'],
                        ','.join(weather_cities) if weather_cities else ','.join(existing['weather_cities']),
                        user_id
                    )
                )
            else:
                conn.execute(
                    'INSERT INTO user_settings (user_id, delivery_time, timezone, weather_cities) VALUES (?, ?, ?, ?)',
                    (user_id, delivery_time or Config.DELIVERY_TIME, timezone or Config.TIMEZONE, ','.join(weather_cities) if weather_cities else ','.join(Config.WEATHER_CITIES))
                )
            conn.commit()

    def log_digest_sent(self, user_id, digest_text):
        with sqlite3.connect(self.db_path) as conn:
            conn.execute(
                'INSERT INTO digest_log (user_id, digest_text) VALUES (?, ?)',
                (user_id, digest_text)
            )
            conn.commit()
