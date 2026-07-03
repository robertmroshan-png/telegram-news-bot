#!/usr/bin/env node

const Database = require('./database.js');
const fs = require('fs');
const path = require('path');
const ProductValidator = require('./validator');

class ReportGenerator {
  constructor() {
    this.db = new Database();
    this.reportPath = path.join(__dirname, '../reports/');
    this.validator = new ProductValidator();

    if (!fs.existsSync(this.reportPath)) {
      fs.mkdirSync(this.reportPath, { recursive: true });
    }
  }

  generateDailyReport() {
    // Get products from last 24 hours
    const products = this.db.getProductsRecent(1);

    if (products.length === 0) {
      console.log('⚠️  No products found in last 24 hours');
      return;
    }

    // Validate and score
    const validated = products.map(p => ({
      ...p,
      validation: this.validator.validate(p)
    }));

    const orderSample = validated.filter(p => p.validation.recommendation.action === 'ORDER_SAMPLE');
    const investigate = validated.filter(p => p.validation.recommendation.action === 'INVESTIGATE');
    const monitor = validated.filter(p => p.validation.recommendation.action === 'MONITOR');

    // Generate markdown report
    const date = new Date().toISOString().split('T')[0];
    const markdown = this.generateMarkdown(validated, orderSample, investigate, monitor);

    // Save as markdown
    const mdPath = path.join(this.reportPath, `daily-${date}.md`);
    fs.writeFileSync(mdPath, markdown);
    console.log('📝 Markdown report:', mdPath);

    // Save as CSV
    const csvPath = path.join(this.reportPath, `daily-${date}.csv`);
    const csv = this.generateCSV(validated);
    fs.writeFileSync(csvPath, csv);
    console.log('📊 CSV report:', csvPath);

    // Save as JSON
    const jsonPath = path.join(this.reportPath, `daily-${date}.json`);
    fs.writeFileSync(jsonPath, JSON.stringify(validated, null, 2));
    console.log('📋 JSON report:', jsonPath);

    return {
      date,
      total: products.length,
      validated: validated.filter(p => p.validation.valid).length,
      orderSamples: orderSample.length,
      investigate: investigate.length,
      monitor: monitor.length,
      topProduct: validated[0]
    };
  }

  generateMarkdown(all, orderSample, investigate, monitor) {
    const date = new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    let md = `# Daily Product Report - ${date}\n\n`;
    md += `**Generated:** ${new Date().toISOString()}\n`;
    md += `**Total Products:** ${all.length}\n`;
    md += `**Validated:** ${all.filter(p => p.validation.valid).length}\n\n`;

    // Order samples section
    if (orderSample.length > 0) {
      md += `## 🎯 ORDER SAMPLES IMMEDIATELY (${orderSample.length})\n\n`;
      md += `| Rank | Product | Category | Cost | Retail | Margin | Score | Supplier | Action |\n`;
      md += `|------|---------|----------|------|--------|--------|-------|----------|--------|\n`;

      orderSample.slice(0, 10).forEach((p, i) => {
        md += `| ${i + 1} | ${p.name} | ${p.category} | $${p.cost_usd} | €${p.retail_price_eur} | ${Math.round(p.gross_margin_pct)}% | ${Math.round(p.validation.score)}/100 | ${p.supplier} | ORDER |\n`;
      });
      md += '\n';
    }

    // Investigate section
    if (investigate.length > 0) {
      md += `## 🔍 INVESTIGATE FURTHER (${investigate.length})\n\n`;
      md += `| Rank | Product | Score | Reason |\n`;
      md += `|------|---------|-------|--------|\n`;

      investigate.slice(0, 5).forEach((p, i) => {
        md += `| ${i + 1} | ${p.name} | ${Math.round(p.validation.score)}/100 | ${p.validation.recommendation.reason} |\n`;
      });
      md += '\n';
    }

    // Top by category
    md += `## 📈 TOP BY CATEGORY\n\n`;
    const byCategory = {};
    all.forEach(p => {
      if (!byCategory[p.category]) byCategory[p.category] = [];
      byCategory[p.category].push(p);
    });

    for (const [cat, prods] of Object.entries(byCategory)) {
      const top = prods.sort((a, b) => b.validation.score - a.validation.score)[0];
      md += `- **${cat}:** ${top.name} (${Math.round(top.validation.score)}/100, €${top.retail_price_eur}, ${Math.round(top.gross_margin_pct)}%)\n`;
    }

    // Key insights
    md += `\n## 💡 KEY INSIGHTS\n\n`;
    const topTrending = all.sort((a, b) => b.tiktok_trend_score - a.tiktok_trend_score)[0];
    const highestMargin = all.sort((a, b) => b.gross_margin_pct - a.gross_margin_pct)[0];
    const lightest = all.sort((a, b) => (a.weight_g || 999) - (b.weight_g || 999))[0];

    md += `- **Hottest Trend:** ${topTrending.name} (TikTok score: ${topTrending.tiktok_trend_score})\n`;
    md += `- **Highest Margin:** ${highestMargin.name} (${Math.round(highestMargin.gross_margin_pct)}%)\n`;
    md += `- **Lightest to Ship:** ${lightest.name} (${lightest.weight_g}g)\n`;

    // Failed validation
    const failed = all.filter(p => !p.validation.valid);
    if (failed.length > 0) {
      md += `\n## ❌ DIDN'T PASS VALIDATION (${failed.length})\n\n`;
      md += `These didn't meet our criteria. Common issues:\n`;

      failed.slice(0, 5).forEach(p => {
        const failedChecks = Object.entries(p.validation.checks)
          .filter(([_, v]) => !v.pass)
          .map(([k, _]) => k)
          .join(', ');
        md += `- ${p.name}: ${failedChecks}\n`;
      });
    }

    // Workflow checklist
    md += `\n## ✅ THIS WEEK'S ACTIONS\n\n`;
    md += `- [ ] Review top candidates\n`;
    md += `- [ ] Order samples for 2-3 products\n`;
    md += `- [ ] Check competitor landscape on Shopify stores\n`;
    md += `- [ ] Validate margin assumptions with suppliers\n`;
    md += `- [ ] Plan content/marketing angle for #1 candidate\n`;
    md += `- [ ] Set up sample tracking\n`;

    return md;
  }

  generateCSV(products) {
    const headers = [
      'Name',
      'Category',
      'Source',
      'Cost (USD)',
      'Retail (EUR)',
      'Margin %',
      'Weight (g)',
      'Shipping (EUR)',
      'Shipping Days',
      'Supplier',
      'Rating',
      'EU Warehouse',
      'TikTok Score',
      'Trend',
      'Risk',
      'Validation Score',
      'Action',
      'Status'
    ];

    let csv = headers.join(',') + '\n';

    products.forEach(p => {
      const row = [
        `"${p.name}"`,
        p.category || '',
        p.source || '',
        p.cost_usd || '',
        p.retail_price_eur || '',
        Math.round(p.gross_margin_pct || 0),
        p.weight_g || '',
        p.shipping_cost_eur || '',
        p.shipping_days || '',
        `"${p.supplier || ''}"`,
        p.supplier_rating || '',
        p.eu_warehouse ? 'Yes' : 'No',
        p.tiktok_trend_score || 0,
        p.trend_direction || '',
        p.risk_level || '',
        Math.round(p.validation.score),
        p.validation.recommendation.action,
        p.status || ''
      ];
      csv += row.join(',') + '\n';
    });

    return csv;
  }
}

// Run if executed directly
if (require.main === module) {
  const gen = new ReportGenerator();
  const result = gen.generateDailyReport();

  if (result) {
    console.log('\n✅ Reports generated successfully');
    console.log(`   📊 ${result.total} products analyzed`);
    console.log(`   ✅ ${result.validated} passed validation`);
    console.log(`   🎯 ${result.orderSamples} ready to sample`);
  }
}

module.exports = ReportGenerator;
