# 🔥 Live Trading Setup Guide

Your bot is now configured for **LIVE TRADING with real NSE data from Yahoo Finance**.

## ⚠️ CRITICAL WARNINGS

1. **Real Money Risk**: Live trading uses real rupees. Start with small capital.
2. **No Guaranteed Profits**: AI signals can fail. Always monitor the bot.
3. **Order Execution Risk**: Market orders execute immediately at current price.
4. **Technical Failures**: Ensure stable internet, no disconnections during trading.
5. **Stop Losses**: Always set stop losses to limit downside risk.

---

## 📊 How It Works

### Data Source
- **Real NSE stock prices** from Yahoo Finance API (`.NS` suffix)
- ~15 minute delay (free tier)
- Updated every 5 minutes by the bot scanner

### Trading Execution
- **Broker**: Zerodha Kite API
- **Order Type**: Market orders (instant execution)
- **Product**: MIS (Intraday trading)
- **Auto Stop Loss**: Bot places stop loss orders automatically

### Risk Management
- **Max Capital Risk**: 1% per trade (configurable)
- **Daily Loss Limit**: 2% max daily loss, bot stops trading
- **Max Open Positions**: 2 concurrent trades
- **Position Sizing**: Calculated by risk = capital × risk% / (entry - stop)

---

## 🔐 Step 1: Get Zerodha API Credentials

### 1. Create Zerodha Account
- Sign up at https://zerodha.com
- Complete KYC & fund your account with trading capital

### 2. Generate API Credentials
```
1. Login to https://console.zerodha.com
2. Go to: Settings → API Consents
3. Create a new API key (Redirect URL: http://localhost:8000)
4. Copy: API Key, API Secret
```

### 3. Get Access Token
```
1. Login to https://kite.zerodha.com
2. Open DevTools (F12)
3. Go to Network tab
4. Refresh page
5. Look for "request_token" in cookies
6. Use this with API secret to get access_token

# Alternative: Use Zerodha Login Flow
import requests

api_key = "your_api_key"
api_secret = "your_api_secret"
request_token = "get_from_login_redirect"

resp = requests.post(
    "https://api.kite.trade/session/token",
    data={
        "api_key": api_key,
        "request_token": request_token,
        "checksum": hashlib.sha256(f"{api_key}{request_token}{api_secret}".encode()).hexdigest()
    }
)
access_token = resp.json()["data"]["access_token"]
```

### 4. Update `.env`
```bash
KITE_API_KEY=your_api_key
KITE_API_SECRET=your_api_secret
KITE_ACCESS_TOKEN=your_access_token
KITE_USER_ID=your_user_id
TRADING_MODE=live
CAPITAL=25000  # Start with ₹25,000
```

---

## 🚀 Step 2: Run Live Bot

### Option 1: Direct Python
```bash
cd trading-bot
source venv/bin/activate
python src/main.py
```

### Option 2: Docker
```bash
cd trading-bot
docker-compose up --build
```

### Option 3: Background (with logging)
```bash
nohup python src/main.py > live_trading.log 2>&1 &
tail -f live_trading.log
```

---

## 📊 Step 3: Monitor Trading

### Dashboard
```bash
open http://localhost:8000
```

### Telegram Alerts
- Real-time buy/sell signals
- Trade execution confirmations
- Daily P&L reports
- Order status updates

### Commands
```
/help          - Show all commands
/status        - Current positions & P&L
/history       - Trade history
/close SYMBOL  - Close a position
/capital       - Check remaining capital
```

---

## 🛑 Step 4: Risk Management Checklist

Before running live:

- [ ] Capital funded in Zerodha account
- [ ] Zerodha API credentials verified
- [ ] Bot tested in paper mode for 1 week minimum
- [ ] All Telegram credentials configured
- [ ] Daily loss limit set to 2% max
- [ ] Risk per trade set to 1%
- [ ] Max positions set to 2
- [ ] Stop losses enabled in live_trader.py
- [ ] Monitor first day manually
- [ ] Have a kill switch plan (close app, manual exit)

---

## 📈 Configuration Options

### Risk Levels

**Conservative (Recommended for beginners)**
```bash
CAPITAL=25000
MAX_RISK_PER_TRADE=0.5    # 0.5% per trade
MAX_DAILY_LOSS=1.0        # 1% daily max loss
MAX_OPEN_POSITIONS=1      # 1 trade at a time
```

**Moderate**
```bash
CAPITAL=50000
MAX_RISK_PER_TRADE=1.0    # 1% per trade
MAX_DAILY_LOSS=2.0        # 2% daily max loss
MAX_OPEN_POSITIONS=2      # 2 concurrent trades
```

**Aggressive (High Risk)**
```bash
CAPITAL=100000
MAX_RISK_PER_TRADE=2.0    # 2% per trade
MAX_DAILY_LOSS=5.0        # 5% daily max loss
MAX_OPEN_POSITIONS=5      # 5 concurrent trades
```

---

## 🔍 Monitoring Scripts

### Daily Report
```bash
python scripts/daily_report.py
```

### Trade History
```bash
python scripts/view_trades.py
```

### Real-time Monitoring
```bash
watch -n 5 'tail -20 logs/trading.log'
```

---

## 🐛 Troubleshooting

### "Zerodha credentials missing"
- Check `.env` file for API key/token
- Verify credentials are correct at https://console.zerodha.com

### Orders not executing
- Check market hours (9:15 AM - 3:30 PM IST)
- Verify sufficient funds in Zerodha account
- Check Zerodha API status page

### Bot crashes
- Check logs: `logs/trading.log`
- Verify internet connection
- Restart: `ps aux | grep main.py` → `kill PID`

### Signals not generating
- Check Ollama running: `curl http://localhost:11434`
- Or let bot use rule engine (fallback)

---

## 💾 Backup & Recovery

### Daily Backups
```bash
cp trading_bot.db trading_bot.db.backup.$(date +%Y%m%d)
```

### Restore from Backup
```bash
cp trading_bot.db.backup.20260703 trading_bot.db
```

---

## 🎯 Next Steps

1. **Paper trade for 1 week** — verify signal quality
2. **Start with ₹25,000** — smallest viable amount
3. **Monitor 1st week manually** — learn the bot's behavior
4. **Scale up gradually** — increase capital once profitable

---

## 📞 Support

- Zerodha Support: https://support.zerodha.com
- Bot Issues: Check `logs/trading.log`
- Telegram: Send message to bot with `/help`

Good luck! 🚀
