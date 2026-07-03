# ⚡ Quick Start - Live Trading (5 min setup)

## 🎯 The 5-Step Setup

### 1️⃣ Get Zerodha Credentials (5 min)
```bash
# Go to: https://console.zerodha.com
# Settings → API Consents → Create API key
# Then go to: https://kite.zerodha.com
# DevTools (F12) → Network → Find request_token in cookies
# Use it to generate access_token

# You'll get:
KITE_API_KEY = abc123...
KITE_API_SECRET = xyz789...
KITE_ACCESS_TOKEN = token_abc123...
KITE_USER_ID = AB1234
```

### 2️⃣ Update `.env` (2 min)
```bash
# trading-bot/.env
KITE_API_KEY=your_api_key_here
KITE_API_SECRET=your_api_secret_here
KITE_ACCESS_TOKEN=your_access_token_here
KITE_USER_ID=your_user_id
TRADING_MODE=live          # ← KEY: Change from "paper" to "live"
CAPITAL=25000              # ← Start with 25k rupees min
```

### 3️⃣ Verify Credentials (2 min)
```bash
cd trading-bot
python scripts/verify_zerodha_credentials.py
# Should show: ✅ Connected to Zerodha!
```

### 4️⃣ Run the Bot
```bash
python src/main.py
# You'll see: 🔥 Bot starting in LIVE mode
```

### 5️⃣ Execute Trades via Telegram
- Bot sends signal: "BUY RELIANCE at ₹2500"
- You click "Execute" in Telegram
- ✅ Real order placed on Zerodha
- ✅ Real rupees traded

---

## 🚀 What Happens Now

| Action | Before (Paper) | Now (Live) |
|--------|----------------|-----------|
| Bot sends signal | Simulated | Real stock price ✅ |
| You click Execute | Fake order | Real order placed ✅ |
| Money | Not deducted | ⚠️ **REAL RUPEES USED** |
| Stop Loss | Simulated | Auto-placed on Zerodha ✅ |
| P&L | Imaginary | Real profit/loss ✅ |

---

## ⚠️ Critical Warnings

1. **No more paper money** — This uses real rupees!
2. **Start small** — ₹25,000 minimum, not ₹100,000+
3. **Monitor first week** — Don't run on autopilot
4. **Daily loss limit** — Bot stops at -2% loss/day
5. **Market hours only** — 9:15 AM - 3:30 PM IST weekdays

---

## 💬 Telegram Commands (After Running)

```
/status        → Show current positions & P&L
/history       → Show last 5 trades
/close INFY    → Close a position manually
/capital       → Check remaining capital
/help          → All commands
```

---

## 📊 Data & Execution

```
Stock Prices    ← Yahoo Finance (NSE) [Real] ✅
Signals         ← AI + Technical Analysis [Real] ✅
Orders          ← Zerodha Kite API [Real] ✅
P&L             ← Your actual profit/loss [Real] ✅
```

---

## ✅ Sanity Check Before Going Live

Run this verification:
```bash
# 1. Check credentials work
python scripts/verify_zerodha_credentials.py

# 2. Check it says: ✅ VERIFICATION COMPLETE

# 3. Check your Zerodha account has funds
# https://zerodha.com → Account → Balance

# 4. Check TRADING_MODE in .env is "live"
grep "TRADING_MODE" trading-bot/.env

# 5. If all green → You're ready!
```

---

## 🎬 First Trade Walk-through

1. **Bot scans** (every 5 min)
   - Gets real NSE prices
   - Generates signal (e.g., "BUY INFY at ₹2400")

2. **Telegram alert**
   - Shows: "🟢 BUY INFY @ ₹2400 | SL: ₹2350 | Target: ₹2500"
   - You see buttons: [Execute] [Dismiss]

3. **You click [Execute]**
   - Real market order placed
   - Zerodha deducts ₹2,400 × qty from your account
   - ✅ Confirmed in Telegram

4. **Auto-managed**
   - Bot monitors price
   - If hits SL ₹2350 → Auto-closes (loss)
   - If hits Target ₹2500 → Auto-closes (profit)

5. **Result**
   - P&L shown in Telegram
   - Trade logged to database
   - Tomorrow you see stats

---

## 🛑 Emergency Stop

If something goes wrong:
```bash
# Kill the bot
ps aux | grep "python src/main.py"
kill -9 <PID>

# Manually close any open positions
# Go to: https://kite.zerodha.com
# Orders → Close any open orders
```

---

## 📈 Expected Results (First Week)

**With good signals:**
- Win rate: 60-70%
- Avg profit per trade: ₹200-500
- Daily target: ₹500-1000

**Varies by:**
- Signal quality (depends on AI model)
- Market conditions
- Risk management settings

---

## 🎓 Key Differences from Paper Trading

| Paper | Live |
|-------|------|
| Bot signal @ ₹2500 | Real price ₹2499-2510 (execution slip) |
| Instant fill | ~1 second delay |
| No fees | Brokerage 0.03% + taxes |
| $0 max loss | Real losses possible |
| Optional monitoring | ⚠️ **MONITOR REQUIRED** |

---

## 💾 Important Backups

Before going live:
```bash
cp trading_bot.db trading_bot.db.backup.20260703
```

---

## 🚨 If Something Breaks

1. **Bot won't start:**
   ```bash
   python scripts/verify_zerodha_credentials.py
   # Check for errors
   ```

2. **Orders not placing:**
   - Check market hours (9:15 AM - 3:30 PM IST)
   - Check account balance in Zerodha
   - Check logs: `tail -f logs/trading.log`

3. **Position won't close:**
   - Try manual close: `/close SYMBOL`
   - Or close in Zerodha app manually

---

## ✨ You're Ready!

1. ✅ Credentials verified
2. ✅ `.env` updated  
3. ✅ Bot tested
4. ✅ Telegram alerts working
5. ✅ First trade ready

```bash
python src/main.py  # Go live! 🚀
```

---

**Questions?** Check `LIVE_TRADING_SETUP.md` for detailed guide.

Good luck! 💰📈
