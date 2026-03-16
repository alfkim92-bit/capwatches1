const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// Place order
router.post('/', auth, (req, res) => {
  const { items, total, shipping_name, shipping_phone, shipping_address, shipping_city, payment_method } = req.body;
  if (!items || !total) return res.status(400).json({ error: 'Invalid order' });

  const result = db.prepare(`
    INSERT INTO orders (user_id, items, total, shipping_name, shipping_phone, shipping_address, shipping_city, payment_method)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(req.user.id, JSON.stringify(items), total, shipping_name, shipping_phone, shipping_address, shipping_city, payment_method || 'cod');

  // Clear cart
  db.prepare('DELETE FROM cart WHERE user_id = ?').run(req.user.id);

  res.json({ success: true, order_id: result.lastInsertRowid });
});

// Get user orders
router.get('/', auth, (req, res) => {
  const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(req.user.id);
  res.json(orders.map(o => ({ ...o, items: JSON.parse(o.items) })));
});

module.exports = router;
