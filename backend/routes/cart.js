const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// Get cart
router.get('/', auth, (req, res) => {
  const items = db.prepare(`
    SELECT c.id, c.quantity, c.color, p.id as product_id, p.name, p.price, p.images, p.colors
    FROM cart c JOIN products p ON c.product_id = p.id
    WHERE c.user_id = ?
  `).all(req.user.id);
  res.json(items.map(i => ({ ...i, images: JSON.parse(i.images), colors: JSON.parse(i.colors) })));
});

// Add to cart
router.post('/', auth, (req, res) => {
  const { product_id, quantity = 1, color } = req.body;
  const existing = db.prepare('SELECT id, quantity FROM cart WHERE user_id = ? AND product_id = ? AND color = ?').get(req.user.id, product_id, color);
  if (existing) {
    db.prepare('UPDATE cart SET quantity = ? WHERE id = ?').run(existing.quantity + quantity, existing.id);
  } else {
    db.prepare('INSERT INTO cart (user_id, product_id, quantity, color) VALUES (?, ?, ?, ?)').run(req.user.id, product_id, quantity, color);
  }
  res.json({ success: true });
});

// Update quantity
router.put('/:id', auth, (req, res) => {
  const { quantity } = req.body;
  if (quantity < 1) {
    db.prepare('DELETE FROM cart WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  } else {
    db.prepare('UPDATE cart SET quantity = ? WHERE id = ? AND user_id = ?').run(quantity, req.params.id, req.user.id);
  }
  res.json({ success: true });
});

// Remove from cart
router.delete('/:id', auth, (req, res) => {
  db.prepare('DELETE FROM cart WHERE id = ? AND user_id = ?').run(req.params.id, req.user.id);
  res.json({ success: true });
});

// Clear cart
router.delete('/', auth, (req, res) => {
  db.prepare('DELETE FROM cart WHERE user_id = ?').run(req.user.id);
  res.json({ success: true });
});

module.exports = router;
