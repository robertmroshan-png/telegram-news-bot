#!/usr/bin/env bash
# Auto-stop trading bot at Indian market close (3:30 PM IST).
# Called by OpenClaw cron every weekday.

BOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
PID_FILE="$BOT_DIR/logs/bot.pid"
LOG_FILE="$BOT_DIR/logs/bot.log"

echo "[$(date)] Market closed — stopping bot..." >> "$LOG_FILE"

if [ ! -f "$PID_FILE" ]; then
  echo "[$(date)] No PID file found; bot may not be running." >> "$LOG_FILE"
  echo "Bot was not running."
  exit 0
fi

while IFS= read -r PID; do
  if kill -0 "$PID" 2>/dev/null; then
    kill "$PID" 2>/dev/null && echo "[$(date)] Killed PID $PID" >> "$LOG_FILE"
  fi
done < "$PID_FILE"

rm -f "$PID_FILE"
echo "[$(date)] Bot stopped." >> "$LOG_FILE"
echo "Bot stopped at $(date)."
