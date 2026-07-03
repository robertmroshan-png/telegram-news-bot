# 🌍 EU Dropshipping Finder

Complete automation system for discovering, validating, and monitoring cheap, easy-to-ship products for European markets.

**Status:** Ready for deployment  
**Last Updated:** 2026-07-03

## What It Does

This system:
- 🔍 **Scrapes** AliExpress, Amazon EU, TikTok for trending products daily
- ✅ **Validates** each product against your criteria (weight, cost, margin, shipping)
- 📊 **Ranks** by profit potential and trend strength
- 📝 **Generates** daily reports (Markdown, CSV, JSON)
- ⏰ **Automates** via cron job (6 AM daily)
- 💾 **Tracks** all products in SQLite database

## Quick Start

```bash
# 1. Setup (one-time)
bash setup.sh

# 2. Run manual scan anytime
npm run scan

# 3. Generate reports
npm run report

# 4. View today's report
cat reports/daily-$(date +%Y-%m-%d).md
```

## Directory Structure

```
eu-dropshipping/
├── config/
│   └── config.json          # All settings (sources, targets, suppliers)
├── scripts/
│   ├── init-db.js           # Initialize SQLite database
│   ├── scraper.js           # Main product scraper
│   ├── validator.js         # Validation logic + scoring
│   └── report-generator.js  # Generate reports
├── data/
│   └── products.db          # SQLite database (auto-created)
├── reports/
│   ├── daily-2026-07-03.md  # Daily markdown reports
│   ├── daily-2026-07-03.csv # CSV export for analysis
│   └── daily-2026-07-03.json# JSON format
├── package.json
└── README.md
```

## Configuration

Edit `config/config.json` to customize:

### Target Criteria
```json
{
  "targets": {
    "weight_max_g": 500,           // Max weight (shipping cost critical)
    "cost_min_usd": 1.50,          // Min wholesale cost
    "cost_max_usd": 8.00,          // Max wholesale cost
    "margin_target_pct": 250,      // Min profit margin %
    "retail_price_min_eur": 15,    // Min retail price
    "retail_price_max_eur": 50,    // Max retail price
    "shipping_cost_max_eur": 3.00, // Max per-unit shipping
    "shipping_days_max": 14        // Max days to EU
  }
}
```

### Sources
Enable/disable data sources:
- ✅ AliExpress (bestsellers, trending)
- ✅ Amazon EU (DE, UK, FR markets)
- ✅ TikTok (viral trends)
- ✅ Google Trends (rising searches)

Edit `config.json` to toggle sources or adjust categories.

## Understanding Reports

### Daily Report (Markdown)

```markdown
# Daily Product Report - Thursday, July 3, 2026

## 🎯 ORDER SAMPLES IMMEDIATELY (3)
Products that pass all criteria. Order these now.

| Product | Category | Cost | Retail | Margin | Score | Supplier | Action |
|---------|----------|------|--------|--------|-------|----------|--------|
| USB-C Charger | phone-accessories | $2.50 | €19.99 | 680% | 92/100 | AliExpress | ORDER |

## 🔍 INVESTIGATE FURTHER (7)
Promising but need more validation.

## 💡 KEY INSIGHTS
- Hottest Trend: Hydrocolloid Pimple Patches (TikTok score: 89)
- Highest Margin: Screen Protector 2-Pack (733%)
- Lightest to Ship: Face Roller (25g)
```

### Validation Score Breakdown
```
Weight:         20 pts  (light = easy to ship)
Cost-to-retail: 30 pts  (good profit potential)
Margin:         20 pts  (>250% target)
Shipping:       15 pts  (fast + affordable)
Trends:         10 pts  (TikTok, Google Trends signal)
Supplier:       10 pts  (rating, viability)
━━━━━━━━━━━━━━━━━━━━━━━━━
Total:          100 pts (max score)
```

### Recommendations
- **80-100:** `ORDER_SAMPLE` - Strong fundamentals, buy now
- **60-79:** `INVESTIGATE` - Promising, needs validation
- **40-59:** `MONITOR` - Interesting, check again later
- **<40:** `SKIP` - Doesn't meet criteria

## Database Schema

### Products Table
```sql
CREATE TABLE products (
  id TEXT PRIMARY KEY,
  name TEXT,
  category TEXT,
  source TEXT,                -- 'AliExpress', 'Amazon', 'TikTok'
  cost_usd REAL,
  retail_price_eur REAL,
  weight_g REAL,
  gross_margin_pct REAL,
  supplier TEXT,
  supplier_rating REAL,
  eu_warehouse INTEGER,       -- 1 = has EU warehouse
  shipping_days INTEGER,
  tiktok_trend_score INTEGER, -- 0-100 based on mentions
  trend_direction TEXT,       -- 'rising', 'stable', 'falling'
  risk_level TEXT,            -- 'low', 'medium', 'high'
  status TEXT,                -- 'discovered', 'sample_ordered', 'live'
  first_seen DATETIME,
  last_updated DATETIME
);
```

### Trends Table (Historical)
Tracks how each product performs over time:
```sql
CREATE TABLE trends (
  product_id TEXT,
  date DATE,
  tiktok_mentions INTEGER,    -- Daily TikTok mention count
  google_trend_score INTEGER, -- 0-100
  amazon_rank_change INTEGER  -- How rank changed
);
```

### Samples Table
Track physical samples you order:
```sql
CREATE TABLE samples (
  product_id TEXT,
  ordered_date DATE,
  arrival_date DATE,
  cost_usd REAL,
  quality_rating INTEGER,     -- Your rating 1-10
  notes TEXT,
  photo_url TEXT
);
```

## Workflow

### Daily (Automated)
```
06:00 CET → Daily scan runs automatically
          → Scrapes all sources
          → Validates products
          → Generates report
          → Saves to reports/daily-*.md
```

### Weekly (Manual)
1. **Review Report** - Read `reports/daily-*.md`
2. **Shortlist** - Pick 2-3 "ORDER_SAMPLE" products
3. **Validate** - Check competitor landscape
   - Search product name on Shopify
   - Check Facebook ads (how people are selling it)
   - Review Amazon seller count (competition level)
4. **Order** - Buy sample from supplier (€10-20 each)
5. **Track** - Log in database with photo

### Monthly (Strategy)
- Review which samples converted to sales
- Update database with quality ratings
- Analyze trends (which categories worked best?)
- Adjust sourcing strategy

## Common Queries

### See all products from last 7 days
```bash
sqlite3 data/products.db "
  SELECT name, category, cost_usd, gross_margin_pct, tiktok_trend_score
  FROM products
  WHERE last_updated > datetime('now', '-7 days')
  ORDER BY tiktok_trend_score DESC;
"
```

### Find high-margin products (>400%)
```bash
sqlite3 data/products.db "
  SELECT name, cost_usd, retail_price_eur, ROUND(gross_margin_pct)
  FROM products
  WHERE gross_margin_pct > 400
  ORDER BY gross_margin_pct DESC;
"
```

### See trending products (TikTok score >70)
```bash
sqlite3 data/products.db "
  SELECT name, tiktok_trend_score, trend_direction, shipping_days
  FROM products
  WHERE tiktok_trend_score > 70
  ORDER BY tiktok_trend_score DESC;
"
```

### Find EU warehouse options
```bash
sqlite3 data/products.db "
  SELECT name, supplier, shipping_days, shipping_cost_eur
  FROM products
  WHERE eu_warehouse = 1
  ORDER BY shipping_days ASC;
"
```

## Automation

### Cron Job (Daily at 6 AM)
After setup, adds this to your crontab:
```
0 6 * * * /path/to/eu-dropshipping/run-daily.sh
```

View your crontab:
```bash
crontab -l | grep dropshipping
```

Remove cron job:
```bash
crontab -e  # Delete the line manually
```

### Manual Checks
```bash
# Just scrape (don't generate report yet)
npm run scan

# Just generate report from existing data
npm run report

# Full cycle (scan + report)
npm start
```

## Supplier Tiers

### Tier 1: EU Warehouses (5-7 days)
- **CJ Dropshipping** - Czech Republic, €1-2 shipping
- **Zendrop** - EU-based fulfillment
- **Printful** - Print-on-demand EU fulfillment

### Tier 2: Fast AliExpress (7-10 days)
- Filter for "EU Warehouse" badge
- Look for <10 days shipping time
- Verify seller rating >4.5

### Tier 3: Validation Only
- Amazon.de - check demand
- eBay.co.uk - check pricing

## Tips for Success

### ✅ DO
- Order multiple samples (5 products, not 1)
- Test quality yourself (rate 1-10)
- Photo each sample (helps with listings)
- Check competitor Facebook ads (see their marketing)
- Start with <500g products (cheaper to ship)
- Target €15-40 retail price (sweet spot for conversion)

### ❌ DON'T
- Ignore weight (shipping will kill your margins)
- Skip supplier validation (low ratings = high returns)
- Chase every trend (many are short-lived)
- Skip competitor research (validate demand first)
- Start with high-return categories (clothing, electronics)
- Assume margins (verify with actual supplier quotes)

## Monitoring

### Check for issues
```bash
# See last 5 scan runs
tail -50 reports/*.md

# Check for errors
npm run scan 2>&1 | grep -i error

# Database integrity
sqlite3 data/products.db ".tables"
sqlite3 data/products.db "SELECT COUNT(*) FROM products;"
```

### Performance
- Each scan takes ~30-60 seconds
- Database queries are instant
- Reports generate in <5 seconds
- Firecrawl credits: ~10-15 per scan

## Troubleshooting

### "Firecrawl API error"
```bash
# Verify API key
echo $FIRECRAWL_API_KEY

# If empty, source zshrc
source ~/.zshrc

# Check credits
firecrawl --status
```

### "Database locked"
```bash
# Close any open connections
# Try again in a few seconds
# Or restart Node.js
pkill -f node
npm run scan
```

### "No products found"
- Check if sources are enabled in `config.json`
- Verify internet connection
- Review Firecrawl credits (might be out)
- Try manual run with verbose output

## Advanced: Custom Scoring

Edit `scripts/validator.js` to change how products are scored:

```javascript
// Example: Weight TikTok trends more heavily
if (product.tiktok_trend_score > 70) score += 25;  // Was 10
```

## Support

- Questions? Check the config comments
- Want to modify? Start in `scripts/validator.js`
- Issues? Review output: `npm run scan 2>&1`

---

**Ready to find products?**
```bash
npm start
```

Good luck! 🚀
