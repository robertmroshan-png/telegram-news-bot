# News Digest Bot - Complete Setup Guide

A production-ready Telegram bot that sends beautifully formatted daily news digests at a time you choose.

## 1. Prerequisites

- Python 3.11 or higher
- A Telegram account
- Claude API key (for news summarization)

## 2. Create a Telegram Bot

1. Open Telegram and search for **@BotFather**
2. Send `/newbot`
3. Choose a name: `News Digest Bot` (or your preference)
4. Choose a username: `your_news_digest_bot` (must be unique)
5. BotFather will give you a **Bot Token** (looks like: `123456789:ABCDefGHIJklmnoPQRstUvwXYZ`)
6. Save this token — you'll need it in the `.env` file

## 3. Get Your Telegram User ID

1. In Telegram, search for **@userinfobot**
2. Send any message
3. It will reply with your **User ID** (a number like `8974456270`)
4. Save this — you'll need it in the `.env` file

## 4. Get Claude API Key

1. Go to [Anthropic Console](https://console.anthropic.com/)
2. Sign in or create an account
3. Click **API keys** in the left sidebar
4. Click **Create Key**
5. Copy your API key and save it safely

## 5. Install Dependencies

```bash
# Clone or download the project
cd telegram-news-bot

# Create a virtual environment (recommended)
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

## 6. Configure `.env` File

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and fill in your details:

```
BOT_TOKEN=your_bot_token_from_botfather
AUTHORIZED_USERS=8974456270
ANTHROPIC_API_KEY=your_claude_api_key

DELIVERY_TIME=22:00
TIMEZONE=Europe/Zurich
WEATHER_CITIES=Zurich,New Delhi
```

**Important variables:**
- `BOT_TOKEN` — From BotFather (required)
- `AUTHORIZED_USERS` — Your Telegram user ID (required)
- `ANTHROPIC_API_KEY` — Claude API key (required)
- `DELIVERY_TIME` — When to send the digest (default 10 PM)
- `TIMEZONE` — Your timezone (see [IANA timezones](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones))
- `WEATHER_CITIES` — Comma-separated cities for weather forecast

## 7. First Test Run

```bash
# Make sure you're in the virtual environment
python main.py
```

You should see:
```
2026-07-03 22:00:00 - __main__ - INFO - Starting News Digest Bot...
2026-07-03 22:00:01 - __main__ - INFO - Bot is running...
```

Open Telegram and send `/start` to your bot. You should get a welcome message.

Send `/digest` to get a digest immediately (for testing).

**To stop the bot: Press Ctrl+C in the terminal**

## 8. Run on Your Laptop 24/7

### macOS / Linux

**Option A: Using `screen` (simple)**

```bash
cd /path/to/telegram-news-bot
source venv/bin/activate
screen -S news-bot python main.py
# Detach with Ctrl+A then D
# Reattach with: screen -r news-bot
```

**Option B: Using LaunchAgent (automatic restart)**

Create `~/Library/LaunchAgents/com.newbot.plist`:

```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
    <key>Label</key>
    <string>com.newbot.digest</string>
    <key>ProgramArguments</key>
    <array>
        <string>/path/to/telegram-news-bot/venv/bin/python</string>
        <string>/path/to/telegram-news-bot/main.py</string>
    </array>
    <key>RunAtLoad</key>
    <true/>
    <key>StandardOutPath</key>
    <string>/tmp/news-bot.log</string>
    <key>StandardErrorPath</key>
    <string>/tmp/news-bot-error.log</string>
</dict>
</plist>
```

Then:
```bash
launchctl load ~/Library/LaunchAgents/com.newbot.plist
# Check status: launchctl list | grep newbot
```

### Windows

**Option A: Task Scheduler**

1. Open Task Scheduler
2. Create Basic Task → Name it "News Bot"
3. Trigger: "At startup"
4. Action: Start a program
5. Program: `C:\path\to\venv\Scripts\python.exe`
6. Arguments: `C:\path\to\main.py`
7. Check "Run whether user is logged in or not"

**Option B: NSSM (Non-Sucking Service Manager)**

```bash
# Download NSSM from https://nssm.cc/download
nssm install NewsBot C:\path\to\venv\Scripts\python.exe C:\path\to\main.py
nssm start NewsBot
```

## 9. Deploy to Free Cloud (Recommended)

### Render.com (Free Tier)

1. Create account at [render.com](https://render.com)
2. Create new **Web Service**
3. Connect your GitHub repo (or zip upload)
4. Set environment variables in Render dashboard:
   - `BOT_TOKEN`
   - `ANTHROPIC_API_KEY`
   - `AUTHORIZED_USERS`
   - etc.
5. Build command: `pip install -r requirements.txt`
6. Start command: `python main.py`
7. Deploy!

### Heroku Alternative (Free tier ended, but still cheap)

Similar process — see [Heroku docs](https://devcenter.heroku.com/articles/deploying-python).

## 10. Bot Commands Quick Reference

Once running, your bot responds to:

| Command | Purpose | Example |
|---------|---------|---------|
| `/digest` | Send digest right now | `/digest` |
| `/settime` | Change delivery time | `/settime 22:30` |
| `/addcity` | Add weather city | `/addcity London` |
| `/removecity` | Remove weather city | `/removecity London` |
| `/help` | Show all commands | `/help` |

## 11. Troubleshooting

**"BOT_TOKEN not set in .env file"**
- Make sure you copied `.env.example` to `.env`
- Check your bot token is correct
- Make sure there are no spaces around the `=` sign

**"No module named 'telegram'"**
- Make sure you activated the virtual environment: `source venv/bin/activate`
- Reinstall: `pip install -r requirements.txt`

**Bot doesn't send digests at scheduled time**
- Check timezone in `.env` matches your location
- Make sure the bot process is running (`python main.py`)
- Check logs for errors

**Weather data not showing**
- Open-Meteo API has no key, but check your internet connection
- City name might be spelled wrong — try exact English names

**Market prices showing "N/A"**
- yfinance rate limits — this is normal during market hours
- Retry after a few minutes

## 12. Monitoring & Logs

Check if bot is running:

```bash
ps aux | grep main.py
```

View logs (if using LaunchAgent):

```bash
tail -f /tmp/news-bot.log
tail -f /tmp/news-bot-error.log
```

## 13. Next Steps

- Add more news sources by editing `config.py` (add RSS feed URLs)
- Customize digest sections in `digest_formatter.py`
- Add more authorized users to `AUTHORIZED_USERS` (comma-separated)
- Enable/disable sections with `ENABLE_*` variables in `.env`

---

**Support:** Check logs if something breaks. All errors are logged with timestamps.

**Privacy:** Your data stays local (SQLite database) or on your server. Never shared.
