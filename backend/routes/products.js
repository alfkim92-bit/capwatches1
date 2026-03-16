const express = require('express');
const router = express.Router();
const db = require('../db');

// Get all products
router.get('/', (req, res) => {
  const products = db.prepare('SELECT * FROM products').all();
  res.json(products.map(p => ({
    ...p,
    colors: JSON.parse(p.colors),
    images: JSON.parse(p.images)
  })));
});

// Get single product
router.get('/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json({ ...product, colors: JSON.parse(product.colors), images: JSON.parse(product.images) });
});

module.exports = router;
