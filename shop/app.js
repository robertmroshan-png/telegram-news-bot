const express = require('express');
const path = require('path');
const nodemailer = require('nodemailer');
const Stripe = require('stripe');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_51234567890');

// Error tracking (Sentry)
if (process.env.SENTRY_DSN) {
  const Sentry = require('@sentry/node');
  Sentry.init({ dsn: process.env.SENTRY_DSN, environment: process.env.NODE_ENV || 'development' });
  app.use(Sentry.Handlers.requestHandler());
}

// Email transporter setup
const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || 'gmail',
  auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASSWORD }
});

app.use(express.static('public'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Simple admin auth middleware
const adminAuth = (req, res, next) => {
  const adminKey = req.headers['x-admin-key'] || req.query.key;
  if (adminKey === process.env.ADMIN_KEY) return next();
  res.status(401).json({ error: 'Unauthorized' });
};

function getProducts() {
  return [
    {
      id: 'smart-posture-corrector',
      name: 'Smart Posture Corrector',
      category: 'Health & Wellness',
      price: 34.99,
      originalPrice: 49.99,
      cost: 5.80,
      margin: '503%',
      rating: 4.8,
      reviews: 1247,
      badge: 'Best Seller',
      description: 'AI-powered posture corrector with vibration alerts. Connects to your phone via Bluetooth to track your posture throughout the day. Lightweight, invisible under clothing, and rechargeable via USB-C. Helps reduce back pain and improve spinal alignment within 2 weeks.',
      features: ['Bluetooth app tracking', 'Vibration reminder alerts', 'USB-C rechargeable (30-day battery)', 'Invisible under clothing', 'Medical-grade materials'],
      specs: { 'Battery Life': '30 days', 'Weight': '68g', 'Connectivity': 'Bluetooth 5.0', 'Charging': 'USB-C', 'Sizes': 'S / M / L / XL' },
      images: [
        'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1559757175-7cb057fba93c?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1552196563-55cd4e45efb3?w=800&h=800&fit=crop'
      ]
    },
    {
      id: 'portable-neck-fan',
      name: 'Portable Bladeless Neck Fan',
      category: 'Summer Essentials',
      price: 29.99,
      originalPrice: 44.99,
      cost: 6.20,
      margin: '384%',
      rating: 4.7,
      reviews: 892,
      badge: 'Trending',
      description: 'Hands-free wearable neck fan with 3 speed settings and 360-degree airflow. Bladeless design is safe and whisper-quiet. Perfect for outdoor activities, commuting, sports events, and travel. USB-C rechargeable with 8-hour battery life.',
      features: ['360-degree airflow', 'Bladeless & safe design', '3 speed settings', '8-hour battery life', 'Weighs only 230g'],
      specs: { 'Battery': '4000mAh', 'Run Time': '6-8 hours', 'Weight': '230g', 'Noise': '<25dB', 'Charging': 'USB-C' },
      images: [
        'https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1527219525722-f9767a7f2884?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1504280390367-361c6d9f38f4?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1530281700549-e82e7bf110d6?w=800&h=800&fit=crop'
      ]
    },
    {
      id: 'mini-projector',
      name: 'Mini Portable Projector',
      category: 'Electronics',
      price: 79.99,
      originalPrice: 129.99,
      cost: 22.00,
      margin: '264%',
      rating: 4.6,
      reviews: 634,
      badge: 'Hot Deal',
      description: 'Pocket-sized HD projector that turns any wall into a 120-inch cinema. Native 1080p resolution with built-in speakers. Connects via HDMI, USB, or wireless screen mirroring. Perfect for movie nights, gaming, and presentations.',
      features: ['Native 1080p HD', '120-inch projection', 'Built-in stereo speakers', 'WiFi screen mirroring', 'Keystone correction'],
      specs: { 'Resolution': '1920x1080', 'Brightness': '8000 lumens', 'Screen Size': '40-120 inch', 'Connectivity': 'HDMI / USB / WiFi', 'Lamp Life': '50,000 hours' },
      images: [
        'https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=800&h=800&fit=crop'
      ]
    },
    {
      id: 'led-strip-lights',
      name: 'Smart LED Strip Lights (10m)',
      category: 'Home & Living',
      price: 24.99,
      originalPrice: 39.99,
      cost: 4.50,
      margin: '455%',
      rating: 4.7,
      reviews: 2103,
      badge: 'Best Seller',
      description: 'Color-changing LED strip lights with app control and music sync. 16 million colors, 28 dynamic modes. Works with Alexa and Google Home. Self-adhesive backing for easy installation on walls, desks, TV, bedroom, and gaming setups.',
      features: ['App & voice control', 'Music sync mode', '16 million colors', 'Works with Alexa/Google Home', 'Easy peel-and-stick install'],
      specs: { 'Length': '10 meters', 'LEDs': '300 SMD 5050', 'Colors': '16 million RGB', 'Control': 'App / Remote / Voice', 'Power': '12V adapter included' },
      images: [
        'https://images.unsplash.com/photo-1615066390971-03e4e1c36ddf?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1558470598-a5dda9640f68?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1598928506311-c55ez637a1a4?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1616627561950-9f746e330187?w=800&h=800&fit=crop'
      ]
    },
    {
      id: 'electric-scalp-massager',
      name: 'Electric Scalp Massager',
      category: 'Health & Wellness',
      price: 19.99,
      originalPrice: 29.99,
      cost: 3.80,
      margin: '426%',
      rating: 4.9,
      reviews: 1856,
      badge: 'Top Rated',
      description: 'Deep-kneading electric scalp massager with 4 massage heads and 84 individual nodes. Promotes blood circulation, relieves stress, and stimulates hair growth. Waterproof design works in the shower. The ultimate relaxation gadget.',
      features: ['4 removable massage heads', '84 kneading nodes', 'IPX7 waterproof', 'Cordless & rechargeable', 'Promotes hair growth'],
      specs: { 'Massage Heads': '4 detachable', 'Nodes': '84 individual', 'Battery': '90 min runtime', 'Waterproof': 'IPX7', 'Charging': 'USB-C' },
      images: [
        'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1560750588-73207b1ef5b8?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1519823551278-64ac92734314?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1552693673-1bf958298935?w=800&h=800&fit=crop'
      ]
    },
    {
      id: 'wireless-earbuds-pro',
      name: 'Wireless Earbuds Pro',
      category: 'Electronics',
      price: 39.99,
      originalPrice: 59.99,
      cost: 8.50,
      margin: '370%',
      rating: 4.7,
      reviews: 3412,
      badge: 'Trending',
      description: 'Premium wireless earbuds with active noise cancellation, transparency mode, and 40-hour total battery life. IPX5 waterproof for workouts. Touch controls, low-latency gaming mode, and crystal-clear call quality with 4 microphones.',
      features: ['Active noise cancellation', '40h total battery life', 'IPX5 waterproof', 'Gaming low-latency mode', '4-mic clear calls'],
      specs: { 'Driver': '13mm dynamic', 'ANC': 'Hybrid -35dB', 'Battery': '8h + 32h case', 'Bluetooth': '5.3', 'Waterproof': 'IPX5' },
      images: [
        'https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&h=800&fit=crop'
      ]
    },
    {
      id: 'sunrise-alarm-clock',
      name: 'Sunrise Simulation Alarm Clock',
      category: 'Home & Living',
      price: 27.99,
      originalPrice: 39.99,
      cost: 6.50,
      margin: '331%',
      rating: 4.8,
      reviews: 945,
      badge: 'Viral',
      description: 'Wake up naturally with gradual sunrise simulation that starts 30 minutes before your alarm. 7 natural sounds, FM radio, and color-changing night light. Dual alarm for couples. Clinically proven to improve morning energy and mood.',
      features: ['30-min sunrise simulation', '7 nature sounds + FM radio', 'Color-changing night light', 'Dual alarms', 'Snooze function'],
      specs: { 'Light': '16 colors, 20 brightness levels', 'Sounds': '7 nature + FM radio', 'Alarms': 'Dual alarm', 'Power': 'USB-C / AC adapter', 'Display': 'LED dimmable' },
      images: [
        'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1495364141860-b0d03eccd065?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1533749871411-5e21e14bcc7d?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1415604934674-561df9abf539?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=800&h=800&fit=crop'
      ]
    },
    {
      id: 'portable-blender',
      name: 'Portable USB Blender',
      category: 'Kitchen & Fitness',
      price: 22.99,
      originalPrice: 34.99,
      cost: 5.00,
      margin: '360%',
      rating: 4.6,
      reviews: 1678,
      badge: 'Summer Hit',
      description: 'Make fresh smoothies anywhere with this powerful portable blender. 6-blade design crushes ice and frozen fruit in 30 seconds. 400ml capacity, USB-C rechargeable, and dishwasher-safe. Your gym bag essential.',
      features: ['6 stainless steel blades', 'Crushes ice in 30 seconds', '400ml BPA-free', 'USB-C rechargeable', 'Self-cleaning mode'],
      specs: { 'Capacity': '400ml / 13.5oz', 'Blades': '6 stainless steel', 'Motor': '150W', 'Battery': '15-20 blends per charge', 'Material': 'BPA-free Tritan' },
      images: [
        'https://images.unsplash.com/photo-1622597467836-f3285f2131b8?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1502741224143-90386d7f8c82?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1505252585461-04db1eb84571?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1553530666-ba11a7da3888?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1638176066666-ffb2f013c7dd?w=800&h=800&fit=crop'
      ]
    },
    {
      id: 'magnetic-phone-case',
      name: 'MagSafe Transparent Phone Case',
      category: 'Phone Accessories',
      price: 16.99,
      originalPrice: 24.99,
      cost: 2.80,
      margin: '507%',
      rating: 4.8,
      reviews: 4521,
      badge: 'Best Seller',
      description: 'Crystal-clear MagSafe-compatible case with built-in magnets for perfect wireless charging alignment. Military-grade drop protection with shock-absorbing corners. Anti-yellowing material stays clear for years. Fits iPhone 14/15/16 series.',
      features: ['MagSafe compatible', 'Military-grade drop protection', 'Anti-yellowing material', 'Slim 1.5mm profile', 'Raised camera lip'],
      specs: { 'Material': 'TPU + PC hybrid', 'Magnets': '38 N52 neodymium', 'Drop Test': 'MIL-STD-810G (2m)', 'Compatibility': 'iPhone 14/15/16', 'Thickness': '1.5mm' },
      images: [
        'https://images.unsplash.com/photo-1601784551446-20c9e07cdbdb?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1580910051074-3eb694886571?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?w=800&h=800&fit=crop'
      ]
    },
    {
      id: 'cloud-slides',
      name: 'Cloud Pillow Slides',
      category: 'Fashion',
      price: 18.99,
      originalPrice: 29.99,
      cost: 3.20,
      margin: '493%',
      rating: 4.9,
      reviews: 6834,
      badge: 'Viral on TikTok',
      description: 'Ultra-soft EVA cloud slides that feel like walking on pillows. Thick 4.5cm sole absorbs impact and supports your feet all day. Non-slip, waterproof, and easy to clean. The #1 trending comfort footwear on TikTok with 50M+ views.',
      features: ['4.5cm thick cloud sole', 'Ultra-lightweight EVA', 'Non-slip textured bottom', 'Waterproof & easy clean', 'Unisex — 12 colors'],
      specs: { 'Material': 'EVA foam', 'Sole Height': '4.5cm', 'Sizes': 'EU 36-45', 'Colors': '12 options', 'Weight': '180g per shoe' },
      images: [
        'https://images.unsplash.com/photo-1603487742131-4160ec999306?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800&h=800&fit=crop',
        'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=800&h=800&fit=crop'
      ]
    }
  ];
}

app.get('/', (req, res) => {
  const products = getProducts();
  res.render('index', { products });
});

app.get('/product/:id', (req, res) => {
  const products = getProducts();
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).render('error');
  const relatedProducts = products.filter(p => p.id !== product.id).slice(0, 4);
  res.render('product', { product, relatedProducts });
});

app.get('/cart', (req, res) => {
  res.render('cart');
});

app.post('/api/checkout', async (req, res) => {
  try {
    const { items, email, name } = req.body;
    if (!items || items.length === 0) return res.status(400).json({ error: 'No items in cart' });

    const products = getProducts();
    let total = 0;
    const orderItems = [];

    items.forEach(item => {
      const product = products.find(p => p.id === item.id);
      if (product) {
        total += product.price * (item.quantity || 1);
        orderItems.push({ name: product.name, price: product.price, qty: item.quantity || 1 });
      }
    });

    const totalAmount = parseFloat(total.toFixed(2));
    const orderId = `ORD-${Date.now()}`;

    // Send order confirmation email
    if (email && process.env.EMAIL_USER) {
      const emailHtml = `
        <h2>Order Confirmation</h2>
        <p>Thank you for your order, ${name}!</p>
        <p><strong>Order ID:</strong> ${orderId}</p>
        <h3>Items:</h3>
        <ul>
          ${orderItems.map(i => `<li>${i.name} x${i.qty} - €${(i.price * i.qty).toFixed(2)}</li>`).join('')}
        </ul>
        <p><strong>Total:</strong> €${totalAmount.toFixed(2)}</p>
        <p>We'll ship your order within 24 hours. Tracking info coming soon!</p>
      `;
      transporter.sendMail({
        from: process.env.EMAIL_USER,
        to: email,
        subject: `Order Confirmation - ${orderId}`,
        html: emailHtml
      }).catch(err => console.log('Email error:', err));
    }

    // For Stripe integration, return payment intent or mock success
    if (process.env.STRIPE_SECRET_KEY && !process.env.STRIPE_SECRET_KEY.includes('test')) {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: Math.round(totalAmount * 100),
        currency: 'eur',
        metadata: { orderId, email, items: JSON.stringify(orderItems) }
      });
      return res.json({ success: true, clientSecret: paymentIntent.client_secret, orderId });
    }

    // Mock payment for test mode
    res.json({ success: true, orderId, total: totalAmount, items: items.length });
  } catch (err) {
    console.error('Checkout error:', err);
    res.status(500).json({ error: 'Checkout failed' });
  }
});

// Admin: Get all products
app.get('/admin/api/products', adminAuth, (req, res) => {
  res.json(getProducts());
});

// Admin: Update product
app.post('/admin/api/products/:id', adminAuth, (req, res) => {
  const { name, price, originalPrice, description } = req.body;
  // In production, this would update a database
  res.json({ success: true, message: 'Product would be updated in database' });
});

// Admin panel page
app.get('/admin', adminAuth, (req, res) => {
  const products = getProducts();
  res.render('admin', { products });
});

app.get('/success', (req, res) => {
  const { orderId } = req.query;
  res.render('success', { orderId });
});

// Sentry error handler
if (process.env.SENTRY_DSN) {
  const Sentry = require('@sentry/node');
  app.use(Sentry.Handlers.errorHandler());
}

// Global error handler
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

app.use((req, res) => {
  res.status(404).render('error');
});

app.listen(PORT, () => {
  console.log(`\n  🛍️  Shop running at http://localhost:${PORT}`);
  console.log(`  👨‍💼 Admin at http://localhost:${PORT}/admin?key=${process.env.ADMIN_KEY || 'demo'}\n`);
});
