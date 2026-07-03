#!/usr/bin/env node

const Database = require('./database.js');

const db = new Database();

console.log('✅ Database initialized');
console.log('📂 Files created:');
console.log('   - data/products.json (main product database)');
console.log('   - data/trends.json (historical trend tracking)');
console.log('   - data/samples.json (sample order tracking)');
console.log('');
console.log('💾 Using JSON-based storage (no compilation needed)');
