const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// Get wishlist
router.get('/', auth, (req, res) => {
  const items = db.prepare(`
    SELECT w.id, p.id as product_id, p.name, p.price, p.images, p.colors, p.badge, p.original_price
    FROM wishlist w JOIN products p ON w.product_id = p.id
    WHERE w.user_id = ?
  `).all(req.user.id);
  res.json(items.map(i => ({ ...i, images: JSON.parse(i.images), colors: JSON.parse(i.colors) })));
});

// Toggle wishlist
router.post('/toggle', auth, (req, res) => {
  const { product_id } = req.body;
  const existing = db.prepare('SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?').get(req.user.id, product_id);
  if (existing) {
    db.prepare('DELETE FROM wishlist WHERE id = ?').run(existing.id);
    res.json({ liked: false });
  } else {
    db.prepare('INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)').run(req.user.id, product_id);
    res.json({ liked: true });
  }
});

// Check if liked
router.get('/check/:product_id', auth, (req, res) => {
  const item = db.prepare('SELECT id FROM wishlist WHERE user_id = ? AND product_id = ?').get(req.user.id, req.params.product_id);
  res.json({ liked: !!item });
});

module.exports = router;
