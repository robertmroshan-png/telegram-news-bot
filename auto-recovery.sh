#!/bin/bash
# Auto-Recovery Script - Fixes common errors before alerting

set -e

EMAIL_FROM="${EMAIL_FROM:-robertmroshan@gmail.com}"
EMAIL_TO="${EMAIL_TO:-roshanmrobert@gmail.com}"
GMAIL_PASSWORD="${GMAIL_APP_PASSWORD}"
TRADING_BOT_DIR="${HOME}/.openclaw/workspace/trading-bot"
LOG_FILE="${HOME}/.openclaw/workspace/recovery.log"

# Logging function
log() {
  echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" >> "$LOG_FILE"
}

# Send email on critical failure
send_alert() {
  local subject="$1"
  local message="$2"

  # Using curl to send via Gmail SMTP
  curl -s --url "smtps://smtp.gmail.com:465" \
    --ssl-reqd \
    --mail-from "$EMAIL_FROM" \
    --mail-rcpt "$EMAIL_TO" \
    --user "$EMAIL_FROM:$GMAIL_PASSWORD" \
    -d "From: $EMAIL_FROM
To: $EMAIL_TO
Subject: $subject
Date: $(date -R)

$message

---
Auto-Recovery Alert
Time: $(date)
Host: $(hostname)
" 2>/dev/null || log "Email send failed"
}

# Check if process is running
check_process() {
  local process_name="$1"
  if ! pgrep -f "$process_name" > /dev/null; then
    log "RECOVERY: Process '$process_name' not found, attempting restart..."
    return 1
  fi
  return 0
}

# Restart trading bot
restart_bot() {
  log "RECOVERY: Restarting trading bot..."
  if [ -f "$TRADING_BOT_DIR/start.sh" ]; then
    cd "$TRADING_BOT_DIR" && bash start.sh >> "$LOG_FILE" 2>&1 &
    sleep 5
    if check_process "trading-bot"; then
      log "SUCCESS: Trading bot restarted"
      return 0
    fi
  fi
  log "FAILED: Could not restart trading bot"
  return 1
}

# Check disk space
check_disk() {
  local usage=$(df -h / | awk 'NR==2 {print $(NF-1)}' | sed 's/%//')
  if [ "$usage" -gt 90 ]; then
    log "ALERT: Disk usage ${usage}% - cleaning up..."
    rm -rf ~/.cache/npm ~/.cache/pip /tmp/* 2>/dev/null || true
    return 1
  fi
  return 0
}

# Check system resources
check_memory() {
  local mem_usage=$(free | grep Mem | awk '{printf("%.0f", $3/$2 * 100)}')
  if [ "$mem_usage" -gt 90 ]; then
    log "ALERT: Memory usage ${mem_usage}% - restarting services..."
    pkill -f "node" 2>/dev/null || true
    sleep 2
    restart_bot
    return 1
  fi
  return 0
}

# Main recovery flow
main() {
  log "=== System Health Check Started ==="

  ERRORS=0

  # Check and fix common issues
  if ! check_process "trading-bot"; then
    if restart_bot; then
      log "Auto-recovery succeeded: Bot restarted"
    else
      ERRORS=$((ERRORS+1))
    fi
  fi

  if ! check_disk; then
    ERRORS=$((ERRORS+1))
  fi

  if ! check_memory; then
    ERRORS=$((ERRORS+1))
  fi

  # Only send alert if auto-recovery failed
  if [ $ERRORS -gt 0 ]; then
    log "CRITICAL: $ERRORS error(s) detected after recovery attempts"
    send_alert "⚠️ System Alert: Auto-Recovery Failed" "$(tail -20 $LOG_FILE)"
  else
    log "✅ All systems healthy"
  fi
}

main "$@"
