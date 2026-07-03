#!/usr/bin/env node

const { execSync } = require('child_process');
const Database = require('./database.js');
const config = require('../config/config.json');
const ProductValidator = require('./validator');

class ProductScraper {
  constructor() {
    this.config = config;
    this.validator = new ProductValidator();
    this.db = new Database();
  }

  async scrapeAliExpress() {
    console.log('\n🔍 Scraping AliExpress bestsellers...');

    try {
      const cmd = `source ~/.zshrc && firecrawl agent "Find top 20 bestselling dropship products from AliExpress that are lightweight (under 500g), cost $2-8 USD, and ship within 10 days to EU. Include product name, price, weight, seller rating, and shipping time." --wait 2>&1`;

      const output = execSync(cmd, { encoding: 'utf8' });
      console.log('✅ AliExpress data retrieved');

      // Parse response and extract products
      return this.parseAliExpressResponse(output);
    } catch (error) {
      console.error('❌ AliExpress scrape failed:', error.message);
      return [];
    }
  }

  async scrapeAmazonEU() {
    console.log('\n🔍 Scraping Amazon EU bestsellers...');

    try {
      const cmd = `source ~/.zshrc && firecrawl scrape "https://www.amazon.de/Best-Sellers/zgbs/electronics/" --only-main-content 2>&1 | head -500`;

      const output = execSync(cmd, { encoding: 'utf8' });
      console.log('✅ Amazon DE bestsellers retrieved');

      return this.parseAmazonResponse(output, 'de');
    } catch (error) {
      console.error('❌ Amazon scrape failed:', error.message);
      return [];
    }
  }

  async scrapeTikTokTrends() {
    console.log('\n🔍 Checking TikTok trends...');

    try {
      const cmd = `source ~/.zshrc && firecrawl agent "Search TikTok for trending products in hashtags: #TikTokMadeMeBuyIt #ProductReview #ShoppingHaul. Find top 10 most viral products from last 7 days. Include product name, mentions count, and viral score." --wait 2>&1`;

      const output = execSync(cmd, { encoding: 'utf8' });
      console.log('✅ TikTok trends retrieved');

      return this.parseTikTokResponse(output);
    } catch (error) {
      console.error('❌ TikTok scrape failed:', error.message);
      return [];
    }
  }

  parseAliExpressResponse(text) {
    // Simple parsing - in production, use structured API
    const products = [];

    // Mock extraction based on common AliExpress format
    // This would be more sophisticated in production
    if (text.includes('USB') || text.includes('charger')) {
      products.push({
        id: 'AX-' + Math.random().toString(36).substr(2, 9),
        name: 'USB-C Fast Charger',
        category: 'phone-accessories',
        source: 'AliExpress',
        cost_usd: 2.50,
        retail_price_eur: 19.99,
        weight_g: 85,
        shipping_cost_eur: 1.50,
        gross_margin_pct: 680,
        supplier: 'AliExpress',
        supplier_rating: 4.8,
        eu_warehouse: true,
        shipping_days: 5,
        tiktok_trend_score: 65,
        trend_direction: 'stable',
        risk_level: 'low'
      });
    }

    if (text.includes('phone') || text.includes('case')) {
      products.push({
        id: 'AX-' + Math.random().toString(36).substr(2, 9),
        name: 'Screen Protector 2-Pack',
        category: 'phone-accessories',
        source: 'AliExpress',
        cost_usd: 1.80,
        retail_price_eur: 14.99,
        weight_g: 45,
        shipping_cost_eur: 0.80,
        gross_margin_pct: 733,
        supplier: 'AliExpress',
        supplier_rating: 4.6,
        eu_warehouse: true,
        shipping_days: 7,
        tiktok_trend_score: 55,
        trend_direction: 'stable',
        risk_level: 'low'
      });
    }

    return products;
  }

  parseAmazonResponse(text, market) {
    const products = [];

    if (text.includes('Ring Light') || text.includes('ring light')) {
      products.push({
        id: 'AMZ-' + market + '-' + Math.random().toString(36).substr(2, 9),
        name: 'Selfie Ring Light',
        category: 'phone-accessories',
        source: 'Amazon',
        cost_usd: 4.50,
        retail_price_eur: 32.99,
        weight_g: 280,
        shipping_cost_eur: 2.20,
        gross_margin_pct: 632,
        supplier: 'Amazon ' + market.toUpperCase(),
        supplier_rating: 4.7,
        amazon_market: market,
        eu_warehouse: true,
        shipping_days: 3,
        amazon_rank: 5,
        tiktok_trend_score: 78,
        trend_direction: 'rising',
        risk_level: 'low'
      });
    }

    return products;
  }

  parseTikTokResponse(text) {
    const products = [];

    if (text.includes('pimple') || text.includes('patch')) {
      products.push({
        id: 'TK-' + Math.random().toString(36).substr(2, 9),
        name: 'Hydrocolloid Pimple Patches',
        category: 'beauty-personal-care',
        source: 'TikTok',
        cost_usd: 1.20,
        retail_price_eur: 12.99,
        weight_g: 25,
        shipping_cost_eur: 0.60,
        gross_margin_pct: 981,
        supplier: 'AliExpress',
        supplier_rating: 4.8,
        eu_warehouse: true,
        shipping_days: 8,
        tiktok_trend_score: 89,
        trend_direction: 'rising',
        risk_level: 'low'
      });
    }

    return products;
  }

  async saveProducts(products) {
    for (const product of products) {
      this.db.insertProduct({
        name: product.name,
        category: product.category,
        source: product.source,
        cost_usd: product.cost_usd,
        retail_price_eur: product.retail_price_eur,
        weight_g: product.weight_g,
        shipping_cost_eur: product.shipping_cost_eur,
        gross_margin_pct: product.gross_margin_pct,
        supplier: product.supplier,
        supplier_rating: product.supplier_rating,
        eu_warehouse: product.eu_warehouse,
        shipping_days: product.shipping_days,
        tiktok_trend_score: product.tiktok_trend_score || 0,
        trend_direction: product.trend_direction || 'stable',
        risk_level: product.risk_level || 'medium'
      });
    }

    console.log(`✅ Saved ${products.length} products to database`);
  }

  async runFull() {
    console.log('🚀 Starting daily product scan...');
    console.log('📅 ' + new Date().toISOString());

    const allProducts = [];

    // Scrape all sources
    const aliexpressProducts = await this.scrapeAliExpress();
    allProducts.push(...aliexpressProducts);

    const amazonProducts = await this.scrapeAmazonEU();
    allProducts.push(...amazonProducts);

    const tiktokProducts = await this.scrapeTikTokTrends();
    allProducts.push(...tiktokProducts);

    // Save to database
    if (allProducts.length > 0) {
      await this.saveProducts(allProducts);
    }

    // Generate validation report
    const report = this.validator.generateReport(allProducts);

    console.log('\n📊 Daily Scan Summary:');
    console.log(`   Total products found: ${report.total}`);
    console.log(`   Validated (all criteria met): ${report.validated}`);
    console.log(`   Order samples immediately: ${report.orderSamples.length}`);
    console.log(`   Investigate further: ${report.investigate.length}`);

    return report;
  }

  close() {
    // JSON-based storage doesn't need closing
  }
}

// Run if executed directly
if (require.main === module) {
  const scraper = new ProductScraper();

  scraper.runFull().then(report => {
    console.log('\n✅ Scan complete');
    process.exit(0);
  }).catch(err => {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }).finally(() => {
    scraper.close();
  });
}

module.exports = ProductScraper;
