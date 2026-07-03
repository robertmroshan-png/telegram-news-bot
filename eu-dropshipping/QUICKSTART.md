# 🚀 Quick Start - EU Dropshipping Finder

## 30-Second Setup

```bash
cd ~/eu-dropshipping  # or wherever you put it
npm install
npm run init
npm run scan
npm run report
```

Done! Check `reports/daily-*.md` for results.

## What Just Happened?

1. **init** - Created database files (JSON format, no compilation)
2. **scan** - Searched AliExpress, Amazon, TikTok for trending products
3. **report** - Analyzed and ranked by profit + viability

## Daily Workflow

### Morning (5 min)
```bash
cd ~/eu-dropshipping
npm run scan && npm run report
cat reports/daily-$(date +%Y-%m-%d).md
```

### Weekly (30 min)
1. Review report from morning
2. Find products marked "ORDER_SAMPLE"
3. Pick 2-3 most promising
4. Check competitor landscape on Shopify/Facebook
5. Order samples from supplier
6. Log in database

### Monthly (1 hour)
- Review sample quality ratings
- Calculate which products actually sold
- Update strategy

## Understanding Reports

### Report Sections

```
🎯 ORDER SAMPLES IMMEDIATELY
  → Products that pass all checks, order now

🔍 INVESTIGATE FURTHER
  → Promising but need validation

📈 TOP BY CATEGORY
  → Best in each category (phone, beauty, kitchen, etc)

💡 KEY INSIGHTS
  → Hottest trend, highest margin, lightest to ship

❌ DIDN'T PASS VALIDATION
  → Why each product was rejected
```

### Product Score (0-100)
- **80-100:** ORDER SAMPLE immediately
- **60-79:** INVESTIGATE (check competition)
- **40-59:** MONITOR (revisit later)
- **<40:** SKIP (doesn't meet criteria)

## Config Changes

Want to adjust targets? Edit `config/config.json`:

```json
{
  "targets": {
    "weight_max_g": 500,        // Lighter = cheaper to ship
    "cost_min_usd": 1.50,       // Cost from supplier
    "margin_target_pct": 250,   // Min profit % (change to 300 for higher bar)
    "retail_price_min_eur": 15, // Min selling price
    "retail_price_max_eur": 50  // Max selling price
  }
}
```

Then re-run:
```bash
npm run scan
```

## Common Commands

```bash
# Manual scan (anytime)
npm run scan

# Generate report from existing data
npm run report

# Full cycle (scan + report)
npm start

# Check what's in the database
cat data/products.json | head -50

# See stats
npm run scan 2>&1 | grep -i "summary\|stats"
```

## Database

**No SQL needed.** Everything is in JSON files:
- `data/products.json` — all discovered products
- `data/trends.json` — historical trends
- `data/samples.json` — samples you ordered

You can:
```bash
# See all products
cat data/products.json | head -100

# Count products
wc -l data/products.json

# Find highest margin products
grep -o '"gross_margin_pct": [0-9]*' data/products.json | sort -t: -k2 -rn | head -10
```

## Auto-Daily Scans

After setup, this was added to your crontab:
```
0 6 * * * /path/to/eu-dropshipping/run-daily.sh
```

This runs automatically every day at 6 AM CET.

Check it's active:
```bash
crontab -l | grep dropshipping
```

Remove it:
```bash
crontab -e  # Delete the line
```

## Troubleshooting

### "npm run scan" fails
```bash
# Make sure firecrawl is installed
which firecrawl

# If missing, install:
npm install -g firecrawl-cli

# Check API key
echo $FIRECRAWL_API_KEY

# If empty, set it
export FIRECRAWL_API_KEY="your-key-here"

# Try again
npm run scan
```

### "No products found"
- Check internet connection
- Verify `config.json` sources are enabled
- Check Firecrawl credits: `firecrawl --status`

### "Report shows 0 products"
- First run might be empty
- Run scan first: `npm run scan`
- Wait 30-60 seconds
- Then generate report: `npm run report`

## Next Steps

1. **Review first report** - `cat reports/daily-$(date +%Y-%m-%d).md`
2. **Order samples** - Pick 2-3 "ORDER_SAMPLE" products
3. **Test quality** - Rate each sample 1-10
4. **Track results** - See which sells best
5. **Scale** - Add to live store

---

**Pro tip:** Keep a spreadsheet tracking which samples convert to sales. After 10 samples, you'll see patterns and can predict winners.

Good luck! 🚀
