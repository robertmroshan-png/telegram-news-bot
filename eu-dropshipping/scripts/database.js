#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

class Database {
  constructor() {
    this.dataDir = path.join(__dirname, '../data');
    this.productsFile = path.join(this.dataDir, 'products.json');
    this.trendsFile = path.join(this.dataDir, 'trends.json');
    this.samplesFile = path.join(this.dataDir, 'samples.json');

    if (!fs.existsSync(this.dataDir)) {
      fs.mkdirSync(this.dataDir, { recursive: true });
    }

    this.init();
  }

  init() {
    if (!fs.existsSync(this.productsFile)) {
      fs.writeFileSync(this.productsFile, JSON.stringify([], null, 2));
    }
    if (!fs.existsSync(this.trendsFile)) {
      fs.writeFileSync(this.trendsFile, JSON.stringify([], null, 2));
    }
    if (!fs.existsSync(this.samplesFile)) {
      fs.writeFileSync(this.samplesFile, JSON.stringify([], null, 2));
    }
  }

  readProducts() {
    const data = fs.readFileSync(this.productsFile, 'utf8');
    return JSON.parse(data);
  }

  writeProducts(products) {
    fs.writeFileSync(this.productsFile, JSON.stringify(products, null, 2));
  }

  insertProduct(product) {
    const products = this.readProducts();

    // Check if product exists (by name + source)
    const index = products.findIndex(p =>
      p.name === product.name && p.source === product.source
    );

    const now = new Date().toISOString();

    if (index >= 0) {
      // Update existing
      products[index] = {
        ...products[index],
        ...product,
        last_updated: now
      };
    } else {
      // Insert new
      products.push({
        id: product.id || `${product.source}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        ...product,
        first_seen: product.first_seen || now,
        last_updated: now,
        status: product.status || 'discovered'
      });
    }

    this.writeProducts(products);
  }

  insertProducts(products) {
    products.forEach(p => this.insertProduct(p));
  }

  getProducts(filters = {}) {
    let products = this.readProducts();

    if (filters.category) {
      products = products.filter(p => p.category === filters.category);
    }
    if (filters.status) {
      products = products.filter(p => p.status === filters.status);
    }
    if (filters.minScore) {
      products = products.filter(p => (p.validation?.score || 0) >= filters.minScore);
    }
    if (filters.minMargin) {
      products = products.filter(p => (p.gross_margin_pct || 0) >= filters.minMargin);
    }
    if (filters.minTiktok) {
      products = products.filter(p => (p.tiktok_trend_score || 0) >= filters.minTiktok);
    }

    return products;
  }

  getProductsRecent(days = 1) {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);

    return this.getProducts().filter(p =>
      new Date(p.last_updated) > cutoff
    );
  }

  updateProductStatus(productId, status) {
    const products = this.readProducts();
    const index = products.findIndex(p => p.id === productId);

    if (index >= 0) {
      products[index].status = status;
      products[index].last_updated = new Date().toISOString();
      this.writeProducts(products);
      return true;
    }
    return false;
  }

  // Trends tracking
  addTrend(productId, trend) {
    const trends = JSON.parse(fs.readFileSync(this.trendsFile, 'utf8'));
    trends.push({
      product_id: productId,
      date: new Date().toISOString().split('T')[0],
      ...trend
    });
    fs.writeFileSync(this.trendsFile, JSON.stringify(trends, null, 2));
  }

  // Samples tracking
  addSample(productId, sample) {
    const samples = JSON.parse(fs.readFileSync(this.samplesFile, 'utf8'));
    samples.push({
      id: `SAMPLE-${Date.now()}`,
      product_id: productId,
      ordered_date: new Date().toISOString().split('T')[0],
      ...sample
    });
    fs.writeFileSync(this.samplesFile, JSON.stringify(samples, null, 2));
  }

  getSamples(productId = null) {
    const samples = JSON.parse(fs.readFileSync(this.samplesFile, 'utf8'));
    if (productId) {
      return samples.filter(s => s.product_id === productId);
    }
    return samples;
  }

  // Statistics
  getStats() {
    const products = this.readProducts();
    const categories = {};
    const sources = {};

    products.forEach(p => {
      categories[p.category] = (categories[p.category] || 0) + 1;
      sources[p.source] = (sources[p.source] || 0) + 1;
    });

    return {
      totalProducts: products.length,
      byCategory: categories,
      bySources: sources,
      avgMargin: products.reduce((sum, p) => sum + (p.gross_margin_pct || 0), 0) / products.length,
      avgWeight: products.reduce((sum, p) => sum + (p.weight_g || 0), 0) / products.length,
      avgTiktokScore: products.reduce((sum, p) => sum + (p.tiktok_trend_score || 0), 0) / products.length
    };
  }
}

// Initialize on first run
if (require.main === module) {
  const db = new Database();
  console.log('✅ Database initialized');
  console.log('📊 Stats:', db.getStats());
}

module.exports = Database;
