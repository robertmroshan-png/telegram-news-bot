# 📰 News Digest Bot

A beautiful, production-ready Telegram bot that sends you a personalized daily news digest before you sleep.

## ✨ Features

✅ **Daily Automated Digest** — Sends at your chosen time (default 10 PM)  
✅ **7 Smart Sections** — World news, Switzerland, tech, markets, weather, fun facts  
✅ **AI Summarization** — Claude API distills complex headlines into simple 2–3 line summaries  
✅ **Real-Time Data** — Weather, stock markets (NIFTY, S&P 500, Bitcoin, gold, currency rates)  
✅ **Customizable** — Change delivery time, add/remove cities, choose news sources  
✅ **Multi-User** — Support for family members or team (whitelist user IDs)  
✅ **Runs 24/7** — Deploy on your laptop or free cloud (Render, Railway, etc.)  
✅ **Offline Resilience** — Caches today's stories in SQLite, instant `/digest` command  
✅ **Production-Ready** — Logging, error handling, auto-restart, no hard crashes  

## 🚀 Quick Start

### 1. Install

```bash
git clone <repo> && cd telegram-news-bot
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 2. Create `.env` file

Copy `.env.example` to `.env` and fill in:

```
BOT_TOKEN=your_bot_token_from_botfather
AUTHORIZED_USERS=your_telegram_user_id
ANTHROPIC_API_KEY=your_claude_api_key
DELIVERY_TIME=22:00
TIMEZONE=Europe/Zurich
WEATHER_CITIES=Zurich,New Delhi
```

[Full setup guide →](SETUP.md)

### 3. Run

```bash
python main.py
```

Send `/start` to your bot in Telegram. Send `/digest` to test immediately.

## 📂 Project Structure

```
telegram-news-bot/
├── main.py                  # Bot entry point, command handlers, scheduling
├── config.py                # Environment config, feeds, defaults
├── database.py              # SQLite: caching, user settings, logs
├── news_sources.py          # RSS feed fetching (world, Swiss, tech news)
├── summarizer.py            # Claude API integration for headline summaries
├── data_fetcher.py          # Weather (Open-Meteo), markets (yfinance)
├── digest_formatter.py      # Format digest into beautiful Telegram message
├── requirements.txt         # Dependencies
├── .env.example             # Template config (copy to .env and fill in)
├── SETUP.md                 # Detailed setup guide
├── SAMPLE_DIGEST.txt        # Example of finished digest
└── README.md                # This file
```

## 🤖 Bot Commands

| Command | Purpose |
|---------|---------|
| `/start` | Welcome & show all commands |
| `/digest` | Send digest right now (on demand) |
| `/settime HH:MM` | Change daily delivery time |
| `/addcity CITY` | Add city to weather forecast |
| `/removecity CITY` | Remove city from forecast |
| `/help` | Show command list again |

## 📊 Digest Sections (in Order)

1. **🌍 TOP WORLD NEWS** — 5 most important global stories
2. **🇨🇭 SWITZERLAND TODAY** — Swiss laws, politics, events, price changes
3. **💻 TECHNOLOGY & AI** — Gadgets, AI, breakthroughs, big company news
4. **💰 MARKETS SNAPSHOT** — NIFTY, SENSEX, S&P 500, Bitcoin, gold, currency rates
5. **🌦️ WEATHER TOMORROW** — Forecast for your cities (temp, rain, advice)
6. **📌 GOOD TO KNOW** — Fun facts, holidays, deadlines, interesting things
7. **😴 Closing line** — Positive note for peaceful sleep

## 🔌 Data Sources

| Section | Source | API/Feed |
|---------|--------|----------|
| World News | RSS feeds | Reuters, BBC, AP, Bloomberg |
| Swiss News | RSS feeds | SwissInfo, SRF News, admin.ch |
| Tech News | RSS feeds | Ars Technica, The Verge |
| Weather | API | Open-Meteo (free, no key) |
| Markets | API | yfinance (Yahoo Finance) |
| Summarization | API | Claude (Anthropic) |

## 🔐 Privacy & Security

- All data stored locally in SQLite (`news_cache.db`, never uploaded)
- Bot token and API keys in `.env` (never committed to git)
- Only authorized Telegram user IDs can use the bot
- No tracking, no ads, no analytics
- Logs include timestamps and errors (for debugging)

## 🛠 Deployment Options

### Option 1: Your Laptop (Simplest)

Just run `python main.py` and keep the terminal open.

For auto-start on reboot:
- **macOS:** LaunchAgent (see SETUP.md)
- **Windows:** Task Scheduler or NSSM
- **Linux:** systemd service

### Option 2: Free Cloud

Deploy to **Render.com** or **Railway** (both have free tiers):

1. Push code to GitHub
2. Create web service / background worker
3. Set environment variables
4. Deploy

[Detailed cloud setup →](SETUP.md#9-deploy-to-free-cloud-recommended)

## ⚙️ Configuration

Edit `.env` to customize:

```env
# When to send digest
DELIVERY_TIME=22:00
TIMEZONE=Europe/Zurich

# Which sections to include
ENABLE_WORLD_NEWS=true
ENABLE_SWISS_NEWS=true
ENABLE_TECH_NEWS=true
ENABLE_MARKETS=true
ENABLE_WEATHER=true
ENABLE_SUMMARIZATION=true

# Weather cities
WEATHER_CITIES=Zurich,New Delhi

# Multiple users
AUTHORIZED_USERS=8974456270,1234567890,9876543210
```

## 📖 Full Setup Guide

[Complete step-by-step guide here →](SETUP.md)

Includes:
- Creating Telegram bot with BotFather
- Getting your Telegram user ID
- Getting Claude API key
- Running on macOS, Windows, Linux
- Cloud deployment (Render, Heroku, etc.)
- Troubleshooting & monitoring

## 🎯 What Makes This Bot Special

✨ **Not just headlines** — AI summarizes each story into 2–3 simple sentences, perfect for pre-sleep reading  
✨ **Glance-friendly** — One message per day, all info organized, emojis for quick scanning  
✨ **Switzerland-focused** — Dedicated section for Swiss news, law changes, rule updates  
✨ **Practical** — Includes weather with actionable advice ("carry umbrella"), market snapshots  
✨ **Bedtime vibes** — Positive closing line, simple English, no sensationalism  
✨ **Hands-off** — Just works. Set it and forget it.  

## 🐛 Troubleshooting

**Bot doesn't start?** → Check `.env` file, make sure all keys are filled in  
**Digest not sending?** → Make sure bot is running (`python main.py`), check logs  
**Weather shows "N/A"?** → City name might be wrong, use official English city names  
**Markets data outdated?** → yfinance has rate limits; wait a few minutes and retry  

[Full troubleshooting →](SETUP.md#11-troubleshooting)

## 📞 Support

- Check the logs for error messages (printed to terminal)
- Review SETUP.md for common issues
- Edit `.env` to enable more verbose logging: `LOG_LEVEL=DEBUG`

## 📄 License

This project is open source. Feel free to modify, fork, and share.

---

**Start building your custom news digest today!** 🚀

[Setup guide →](SETUP.md)
