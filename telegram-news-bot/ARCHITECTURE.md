# Architecture & Data Flow

## High-Level Flow

```
Telegram User
    ↓
(sends /digest or scheduled time triggers)
    ↓
main.py (Bot Handler)
    ├─→ news_sources.py (Fetch RSS feeds)
    ├─→ summarizer.py (Claude API → summarize headlines)
    ├─→ data_fetcher.py (Weather, Markets)
    ├─→ digest_formatter.py (Format into message)
    ├─→ database.py (Cache today's news)
    └─→ Telegram Bot API (Send message back)
```

## Component Breakdown

### 1. **main.py** — The Command Center
- **Responsibility:** Bot initialization, command handlers, scheduling
- **Key functions:**
  - `start()` — Handle `/start` command
  - `digest_command()` — On-demand digest (`/digest`)
  - `settime_command()` — Change delivery time
  - `send_digest()` — Core function that orchestrates news fetching + formatting
  - `schedule_digest()` — APScheduler sets up daily delivery based on user settings

**Why separated:**
- Keeps command handlers clean and testable
- Easy to add more commands later

### 2. **config.py** — Settings & Credentials
- **Responsibility:** Load environment variables, define defaults
- **Key exports:**
  - `Config.BOT_TOKEN` — Telegram bot token
  - `Config.AUTHORIZED_USERS` — Whitelist of Telegram IDs
  - `Config.ANTHROPIC_API_KEY` — Claude API key
  - `Config.DELIVERY_TIME` — Default delivery time
  - `Config.WORLD_NEWS_FEEDS`, `SWISS_NEWS_FEEDS`, `TECH_NEWS_FEEDS` — RSS feed URLs

**Why separated:**
- All configuration in one place
- Easy to customize without touching code
- Validates required keys on startup

### 3. **database.py** — Local Data Storage
- **Responsibility:** SQLite caching, user settings, logs
- **Three tables:**
  - `news_cache` — Today's news stories (section, headline, summary, source, URL)
  - `user_settings` — Per-user preferences (delivery time, timezone, weather cities)
  - `digest_log` — History of sent digests (for audit/debugging)

**Why separated:**
- Instant `/digest` command (no need to re-fetch from internet)
- Stores user settings (multiple users can have different preferences)
- Provides audit trail

**Sample query:**
```python
# Get today's cached news
db.get_today_news()  
# Returns: [(section, headline, summary, source, url), ...]

# Update user's delivery time
db.update_user_settings(user_id=123, delivery_time='22:30')
```

### 4. **news_sources.py** — RSS Feed Aggregation
- **Responsibility:** Fetch and parse RSS feeds
- **Key methods:**
  - `fetch_world_news()` — Reuters, BBC, AP, Bloomberg
  - `fetch_swiss_news()` — SwissInfo, SRF News, admin.ch
  - `fetch_tech_news()` — Ars Technica, The Verge
  - `fetch_all_news()` — Orchestrate all three + cache

**Why separated:**
- Clean separation of data fetching logic
- Easy to swap feed URLs in `config.py`
- Can add more feeds without touching bot code
- Error handling: if one feed fails, others continue

### 5. **summarizer.py** — AI-Powered Headline Simplification
- **Responsibility:** Use Claude API to rewrite headlines into simple sentences
- **Key methods:**
  - `summarize_headline(headline, original_summary)` — Single headline
  - `summarize_multiple(articles)` — Batch multiple headlines

**Process:**
```
Complex headline: "Federal Reserve Signals Potential Rate Pause Amid Mixed Inflation Data"
↓
Claude prompt: "Write 2-3 simple sentences explaining this, why it matters"
↓
Output: "The US central bank might stop raising interest rates soon. This could make borrowing cheaper for families and businesses. Markets are watching closely for next week's announcement."
```

**Fallback:** If Claude API fails or `ENABLE_SUMMARIZATION=false`, uses original headline/summary.

### 6. **data_fetcher.py** — Real-Time Market & Weather Data
- **Responsibility:** Fetch weather and market data from external APIs
- **Key methods:**
  - `fetch_weather(city)` — Open-Meteo API (free, no key)
  - `fetch_markets()` — yfinance (free)
  - `get_interesting_fact()` — Curated facts (rotated daily)

**APIs used:**
- **Open-Meteo:** Weather forecast (free, no authentication)
- **yfinance:** Stock prices, crypto, forex (free, rate-limited but for daily use it's fine)

### 7. **digest_formatter.py** — Beautiful Message Assembly
- **Responsibility:** Arrange all data into a single, formatted Telegram message
- **Key methods:**
  - `format_digest(news_data, weather_cities)` — Main formatter
  - `split_message(text, max_length)` — Split if exceeds Telegram's 4096 char limit

**Output format:**
```
📰 Your World Today — Friday, 3 July 2026

🌍 TOP WORLD NEWS
1. [Headline summary in 2-3 simple sentences]
   [Source]

2. [Next headline]
   ...

🇨🇭 SWITZERLAND TODAY
...

💻 TECHNOLOGY & AI
...

💰 MARKETS SNAPSHOT
📈 India: NIFTY X | SENSEX Y
...

🌦️ WEATHER TOMORROW
Zurich: 18-26°C, 35% rain. ☀️ nice and clear
...

📌 GOOD TO KNOW
[Interesting fact]

😴 Sleep well, and see you tomorrow!
```

## Data Flow - Detailed Example

**Scenario:** User runs `/digest` at 3 PM

```
1. User sends /digest to bot
   └─> Telegram Bot API receives command

2. main.py:digest_command() is called
   └─> Check if user is authorized ✓
   └─> Send "⏳ Generating digest..." message
   └─> Call send_digest(context, user_id=123)

3. send_digest() orchestrates everything:
   a) news_sources.py:NewsAggregator.fetch_all_news()
      ├─ fetch_world_news()
      │  └─ Parse Reuters, BBC, AP, Bloomberg RSS feeds
      │  └─ Extract headline, link, summary
      │  └─ Cache in database.news_cache
      ├─ fetch_swiss_news()
      │  └─ Parse SwissInfo, SRF, admin.ch
      │  └─ Cache in database
      └─ fetch_tech_news()
         └─ Parse Ars Technica, The Verge
         └─ Cache in database

   b) For each cached article, summarizer.py:summarize_headline()
      ├─ Send to Claude API with prompt
      ├─ Receive 2-3 sentence summary
      └─ Use summary in final digest

   c) data_fetcher.py:
      ├─ fetch_weather('Zurich')
      │  └─ Call Open-Meteo API
      │  └─ Parse tomorrow's forecast
      ├─ fetch_weather('New Delhi')
      │  └─ Same process
      └─ fetch_markets()
         └─ Call yfinance for NIFTY, SENSEX, S&P 500, BTC, etc.

   d) digest_formatter.py:format_digest(news_data, weather_cities)
      ├─ Arrange all sections in order
      ├─ Add emojis, bold headlines
      ├─ Write human-friendly sentences
      └─ Return single formatted string

   e) Check message length:
      ├─ If ≤ 4096 chars: send as 1 message
      └─ If > 4096 chars: split and send 2+ messages

4. Send via Telegram Bot API
   └─> Message arrives in user's chat

5. Log in database:
   └─> database.py:log_digest_sent(user_id=123, digest_text)
       (for audit trail)

6. Clear old cache (>7 days)
   └─> database.clear_old_cache(days=7)
```

## Scheduled Execution

**Daily delivery at 10 PM:**

```
APScheduler (running in background)
    ↓
Every day at 22:00 (configurable)
    ↓
Trigger send_digest() for each authorized user
    ↓
Send via Telegram Bot API
```

How it works:
1. User creates account / sets `/settime 22:00`
2. `main.py:schedule_digest()` reads user settings from database
3. APScheduler adds a cron job: `hour=22, minute=00`
4. Job fires automatically at 22:00, runs `send_digest()`
5. Bot sends digest to user

## Error Handling

Each module handles its own errors gracefully:

```python
# news_sources.py
for feed_url in feeds:
    try:
        feed = feedparser.parse(feed_url)
        # ... process
    except Exception as e:
        logger.warning(f"Error fetching from {feed_url}: {e}")
        # Continue to next feed, don't crash

# summarizer.py
try:
    message = client.messages.create(...)
except Exception as e:
    logger.error(f"Error summarizing: {e}")
    return headline  # Fallback to original headline

# main.py:send_digest()
try:
    # All orchestration
except Exception as e:
    logger.error(f"Error sending digest: {e}")
    for uid in AUTHORIZED_USERS:
        send_message(uid, f"⚠️ Error: {e}")  # Alert user
```

**Result:** Bot never crashes. If a feed or API fails, digest still gets sent with partial data.

## Performance Considerations

1. **Caching** — News cached per day, so `/digest` is instant (no re-fetch)
2. **Rate limiting** — yfinance rate-limits, but we only fetch once per day
3. **Open-Meteo** — No rate limits on free tier for daily use
4. **Claude API** — Charged per token; 1 article summary ~20-30 tokens ($0.0001-0.0002)
5. **Scheduling** — APScheduler is lightweight; runs in single async loop

**Cost estimate:**
- Telegram API: free
- Claude API: ~$0.01-0.02 per day (~300 words summarized)
- Open-Meteo: free
- yfinance: free
- **Total: ~$0.30/month** (cheap!)

## Extensibility

Easy to add:
- More news feeds (just add to `Config.WORLD_NEWS_FEEDS`)
- More sections (edit `digest_formatter.py`)
- More users (add to `AUTHORIZED_USERS`)
- Custom weather cities (users can `/addcity`)
- Different summarization model (swap `client.messages.create()` in `summarizer.py`)

---

**That's the architecture!** Clean separation of concerns, error-resilient, easy to extend.
