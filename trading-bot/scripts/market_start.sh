#!/usr/bin/env bash
# Auto-start trading bot at Indian market open (9:15 AM IST).
# Called by OpenClaw cron every weekday.

set -e
BOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PID_FILE="$BOT_DIR/logs/bot.pid"
LOG_FILE="$BOT_DIR/logs/bot.log"

mkdir -p "$BOT_DIR/logs"

# Already running?
if [ -f "$PID_FILE" ]; then
  PID=$(cat "$PID_FILE")
  if kill -0 "$PID" 2>/dev/null; then
    echo "[$(date)] Bot already running (PID $PID)" >> "$LOG_FILE"
    exit 0
  fi
fi

echo "[$(date)] Market open — starting bot..." >> "$LOG_FILE"

cd "$BOT_DIR"
if [ ! -d venv ]; then
  python3 -m venv venv
  ./venv/bin/pip install --quiet --disable-pip-version-check \
    fastapi 'uvicorn[standard]' python-dotenv loguru pandas numpy requests jinja2 pydantic yfinance
fi

# Refresh Zerodha access token if credentials are configured
if grep -q "KITE_TOTP_SECRET=.\+" "$BOT_DIR/.env" 2>/dev/null; then
  echo "[$(date)] Refreshing Zerodha access token..." >> "$LOG_FILE"
  ./venv/bin/python scripts/zerodha_login.py >> "$LOG_FILE" 2>&1 || \
    echo "[$(date)] WARNING: Zerodha login failed — using yfinance fallback" >> "$LOG_FILE"
fi

# Start main bot in background
nohup ./venv/bin/python src/main.py >> "$LOG_FILE" 2>&1 &
BOT_PID=$!
echo $BOT_PID > "$PID_FILE"

# Start dashboard in background
nohup ./venv/bin/uvicorn src.api.dashboard:app --host 127.0.0.1 --port 8000 >> "$LOG_FILE" 2>&1 &
echo $! >> "$PID_FILE"

echo "[$(date)] Bot started (PID $BOT_PID). Dashboard: http://127.0.0.1:8000" >> "$LOG_FILE"
echo "Bot started at $(date). PID=$BOT_PID"
