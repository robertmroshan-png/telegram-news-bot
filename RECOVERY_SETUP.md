# 24/7 Auto-Recovery System

## ✅ What's Running

**Cron Job:** System Health Monitor
- **Interval:** Every 5 minutes (24/7)
- **Job ID:** `6d48034a-a1c8-45c3-89f7-124083a58942`

## 📋 Auto-Recovery Features

The `auto-recovery.sh` script automatically:

1. **Check Process Status**
   - Monitors trading-bot and other critical processes
   - Auto-restarts if crashed

2. **Cleanup Resources**
   - Monitor disk space (alert if >90%)
   - Clear cache/temp files if needed
   - Monitor memory usage (alert if >90%)

3. **Smart Alerting**
   - ✅ If auto-recovery **succeeds** → No email (silent fix)
   - ⚠️ If auto-recovery **fails** → Email sent to roshanmrobert@gmail.com with error details

## 🔧 Configuration

Email settings in `~/.claude/settings.json`:
```json
{
  "env": {
    "EMAIL_FROM": "robertmroshan@gmail.com",
    "EMAIL_TO": "roshanmrobert@gmail.com",
    "GMAIL_APP_PASSWORD": "YOUR_16_CHAR_APP_PASSWORD"
  }
}
```

**⚠️ IMPORTANT:** Replace `YOUR_16_CHAR_APP_PASSWORD` with your Gmail App Password (from myaccount.google.com → Security → App passwords)

## 📊 Logs

Recovery attempts logged to: `~/.openclaw/workspace/recovery.log`

View logs:
```bash
tail -f ~/.openclaw/workspace/recovery.log
```

## 🛑 To Disable

If you need to stop the monitor:
```bash
cron list  # See all jobs
cron remove <job-id>  # Stop this one
```

## Next Steps

1. ✅ Add your Gmail App Password to settings.json
2. ✅ System runs 24/7 automatically
3. ✅ Errors auto-fixed silently
4. ✅ Only emailed if critical failure persists
