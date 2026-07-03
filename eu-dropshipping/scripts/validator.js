#!/usr/bin/env node

const config = require('../config/config.json');

class ProductValidator {
  constructor() {
    this.targets = config.targets;
  }

  validate(product) {
    const checks = {
      weight: this.checkWeight(product.weight_g),
      cost: this.checkCost(product.cost_usd),
      margin: this.checkMargin(product.gross_margin_pct),
      price: this.checkPrice(product.retail_price_eur),
      shipping: this.checkShipping(product.shipping_cost_eur, product.shipping_days),
      viability: this.checkViability(product)
    };

    const score = this.calculateScore(checks, product);

    return {
      valid: Object.values(checks).every(c => c.pass),
      checks,
      score,
      recommendation: this.getRecommendation(score, checks)
    };
  }

  checkWeight(weight) {
    const pass = weight && weight <= this.targets.weight_max_g;
    return {
      pass,
      message: pass
        ? `✅ Weight ${weight}g (target <${this.targets.weight_max_g}g)`
        : `❌ Weight ${weight}g exceeds ${this.targets.weight_max_g}g - shipping too expensive`
    };
  }

  checkCost(cost) {
    const pass = cost && cost >= this.targets.cost_min_usd && cost <= this.targets.cost_max_usd;
    return {
      pass,
      message: pass
        ? `✅ Cost $${cost} (range $${this.targets.cost_min_usd}-$${this.targets.cost_max_usd})`
        : `❌ Cost $${cost} outside target range`
    };
  }

  checkMargin(margin) {
    const pass = margin && margin >= this.targets.margin_target_pct;
    return {
      pass,
      message: pass
        ? `✅ Margin ${Math.round(margin)}% (target >${this.targets.margin_target_pct}%)`
        : `❌ Margin ${Math.round(margin)}% below target ${this.targets.margin_target_pct}%`
    };
  }

  checkPrice(price) {
    const pass = price && price >= this.targets.retail_price_min_eur && price <= this.targets.retail_price_max_eur;
    return {
      pass,
      message: pass
        ? `✅ Retail €${price} (range €${this.targets.retail_price_min_eur}-€${this.targets.retail_price_max_eur})`
        : `❌ Retail price outside target range`
    };
  }

  checkShipping(shippingCost, shippingDays) {
    const costPass = shippingCost && shippingCost <= this.targets.shipping_cost_max_eur;
    const daysPass = shippingDays && shippingDays <= this.targets.shipping_days_max;
    const pass = costPass && daysPass;

    return {
      pass,
      message: pass
        ? `✅ Shipping €${shippingCost} in ${shippingDays} days`
        : `❌ Shipping too expensive (€${shippingCost}) or slow (${shippingDays} days)`
    };
  }

  checkViability(product) {
    const hasRating = product.supplier_rating && product.supplier_rating >= 4.5;
    const hasReviews = !product.review_count || product.review_count > 10;
    const noHighReturn = product.category && !this.highReturnCategories().includes(product.category);

    const pass = hasRating && hasReviews && noHighReturn;

    return {
      pass,
      message: pass
        ? '✅ Supplier credible, reviews sufficient, low return risk'
        : '❌ Supplier concerns or high return risk category'
    };
  }

  calculateScore(checks, product) {
    let score = 0;

    // Weight: light products = better
    if (checks.weight.pass) score += 20;
    if (product.weight_g < 200) score += 10;

    // Cost-to-retail ratio
    if (checks.cost.pass) score += 15;
    if (checks.price.pass) score += 15;

    // Margin
    if (checks.margin.pass) score += 20;
    if ((product.gross_margin_pct || 0) > 400) score += 10;

    // Shipping
    if (checks.shipping.pass) score += 15;
    if (product.eu_warehouse) score += 10;

    // Trend signals
    if (product.tiktok_trend_score > 70) score += 10;
    if (product.trend_direction === 'rising') score += 5;

    // Supplier viability
    if (checks.viability.pass) score += 10;

    return Math.min(score, 100);
  }

  getRecommendation(score, checks) {
    if (score >= 80) {
      return { action: 'ORDER_SAMPLE', confidence: 'high', reason: 'Strong fundamentals, order sample immediately' };
    } else if (score >= 60) {
      return { action: 'INVESTIGATE', confidence: 'medium', reason: 'Promising but needs validation, check competitor landscape' };
    } else if (score >= 40) {
      return { action: 'MONITOR', confidence: 'low', reason: 'Interesting but needs improvement, revisit in 1 week' };
    } else {
      return { action: 'SKIP', confidence: 'low', reason: 'Does not meet baseline criteria' };
    }
  }

  highReturnCategories() {
    return ['clothing', 'footwear', 'electronics', 'jewelry'];
  }

  generateReport(products) {
    const validated = products.map(p => ({
      ...p,
      validation: this.validate(p)
    }));

    const byScore = validated.sort((a, b) => b.validation.score - a.validation.score);

    return {
      total: products.length,
      validated: byScore.filter(p => p.validation.valid).length,
      topCandidates: byScore.slice(0, 10),
      orderSamples: byScore.filter(p => p.validation.recommendation.action === 'ORDER_SAMPLE'),
      investigate: byScore.filter(p => p.validation.recommendation.action === 'INVESTIGATE'),
      summary: byScore
    };
  }
}

module.exports = ProductValidator;
