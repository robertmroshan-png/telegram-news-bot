# 👋 START HERE

Welcome to your EU Dropshipping Finder! This system runs **daily automated product discovery** for profitable dropshipping opportunities.

## ⚡ 60-Second Start

```bash
cd eu-dropshipping
npm run start  # scan + generate report (takes ~1 minute)
cat reports/daily-$(date +%Y-%m-%d).md  # view results
```

That's it. Tomorrow at 6 AM, it runs automatically.

## 📚 Documentation

Read these in order:

1. **[QUICKSTART.md](QUICKSTART.md)** ← START HERE (5 min read)
   - 30-second setup
   - Daily workflow
   - Common commands

2. **[SETUP_COMPLETE.md](SETUP_COMPLETE.md)** ← Then read this (10 min)
   - What you built
   - How scoring works
   - Success workflow
   - Troubleshooting

3. **[README.md](README.md)** ← Reference docs
   - Full documentation
   - Database schema
   - Advanced configuration
   - SQL queries for analysis

## 🎯 What This Does

Every day at 6 AM (or manually):

1. **Scans** AliExpress, Amazon, TikTok for trending products
2. **Validates** each product (weight, cost, margin, shipping)
3. **Scores** them 0-100 based on profit potential
4. **Reports** top candidates to order samples of

## 📊 Sample Report Output

```
# Daily Product Report - Thursday, July 3, 2026

## 🎯 ORDER SAMPLES IMMEDIATELY (3)

| Product | Cost | Retail | Margin | Score |
|---------|------|--------|--------|-------|
| USB-C Charger | $2.50 | €19.99 | 680% | 92/100 |
| Ring Light | $4.50 | €32.99 | 632% | 88/100 |
| Pimple Patches | $1.20 | €12.99 | 981% | 85/100 |

**Action:** Order these immediately. Strong profit margins, fast shipping, trending.

## 🔍 INVESTIGATE FURTHER (7)
...need validation but promising

## 💡 KEY INSIGHTS
- Hottest Trend: Pimple Patches (TikTok score: 89)
- Highest Margin: Screen Protectors (733%)
- Lightest: Face Roller (25g)
```

## 🚀 Next Steps

### Today
1. ✅ Read QUICKSTART.md
2. ✅ Run: `npm run start`
3. ✅ Review report

### This Week
1. Order 2-3 samples from top products
2. Check competitor marketing (Facebook ads)
3. Rate sample quality

### This Month
1. Launch best products
2. Test with simple content
3. Analyze conversion rates

## 🔧 Configuration

Change settings in `config/config.json`:

```json
{
  "targets": {
    "weight_max_g": 500,        // max weight (lighter = cheaper shipping)
    "margin_target_pct": 250,   // min profit % (or 350 for higher bar)
    "retail_price_min_eur": 15  // min selling price
  }
}
```

Then rerun: `npm run scan`

## 📁 Project Structure

```
eu-dropshipping/
├── START_HERE.md          ← You are here
├── QUICKSTART.md          ← 30-second guide
├── SETUP_COMPLETE.md      ← Full guide
├── README.md              ← Reference docs
├── config/config.json     ← Settings (edit this)
├── scripts/               ← Code (don't edit unless advanced)
├── data/                  ← Database (auto-created)
└── reports/               ← Daily reports (CSV, JSON, Markdown)
```

## 💡 Key Features

- ✅ **Automated daily** - Runs 6 AM every day (cron job)
- ✅ **Multi-source** - Scrapes AliExpress, Amazon, TikTok
- ✅ **Smart scoring** - Validates profit + viability
- ✅ **Zero setup** - No SQL, no compilation, no external services
- ✅ **Beautiful reports** - Markdown, CSV, JSON formats
- ✅ **Easy to modify** - Change targets in config.json

## 🎯 Success Metrics

This system helps you find:
- Products with **250-400%+ margins**
- Weight **<500g** (easy/cheap to ship to EU)
- Strong **TikTok trends** (validation signal)
- EU warehouse options (**5-7 day delivery**)
- **Low competition** (few sellers)

## ⏰ Automation

Cron job active? Check:
```bash
crontab -l | grep dropshipping
```

See all cron jobs:
```bash
crontab -l
```

Remove (if needed):
```bash
crontab -e  # Delete the line manually
```

## 🔍 Check Status

```bash
# See products in database
wc -l data/products.json

# Check latest report
ls -lh reports/daily-*

# View today's report
cat reports/daily-$(date +%Y-%m-%d).md

# Manual scan anytime
npm run scan

# Regenerate report
npm run report
```

## ❓ FAQ

**Q: Does it cost money?**  
A: No. Uses your Firecrawl API (free tier: 1000 credits/month = 50+ scans).

**Q: What if I want different products?**  
A: Edit `config/config.json`, change weight/margin/price targets.

**Q: How do I track samples I order?**  
A: Update status in database: `data/samples.json`

**Q: Can I modify the scoring?**  
A: Yes, edit `scripts/validator.js` (for advanced users).

**Q: What if cron doesn't work?**  
A: Run manual: `npm run start` (or set up manual reminder).

## 🚀 You're Ready!

1. Read QUICKSTART.md
2. Run `npm run start`
3. Check reports/daily-*.md
4. Order some samples
5. Repeat tomorrow

---

**Next:** [QUICKSTART.md](QUICKSTART.md) →
