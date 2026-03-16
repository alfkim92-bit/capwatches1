const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'capwatches.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    phone TEXT,
    address TEXT,
    city TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    original_price REAL,
    category TEXT,
    colors TEXT,
    images TEXT,
    stock INTEGER DEFAULT 10,
    featured INTEGER DEFAULT 0,
    badge TEXT
  );

  CREATE TABLE IF NOT EXISTS cart (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    quantity INTEGER DEFAULT 1,
    color TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS wishlist (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    product_id INTEGER NOT NULL,
    UNIQUE(user_id, product_id)
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    items TEXT NOT NULL,
    total REAL NOT NULL,
    status TEXT DEFAULT 'pending',
    shipping_name TEXT,
    shipping_phone TEXT,
    shipping_address TEXT,
    shipping_city TEXT,
    payment_method TEXT DEFAULT 'cod',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`);

// Seed products if empty
const count = db.prepare('SELECT COUNT(*) as c FROM products').get();
if (count.c === 0) {
  const insert = db.prepare(`
    INSERT INTO products (name, description, price, original_price, category, colors, images, stock, featured, badge)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const products = [
    {
      name: 'CAP Sovereign Elite',
      description: 'The pinnacle of horology — a masterpiece of precision engineering with a sapphire crystal face, Swiss-movement, and a 316L stainless steel case. Inspired by the boardrooms of the world\'s elite.',
      price: 45000,
      original_price: 58000,
      category: 'Luxury',
      colors: JSON.stringify(['#C0C0C0', '#FFD700', '#1a1a2e', '#8B4513']),
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=600&q=80',
        'https://images.unsplash.com/photo-1587836374828-4dbafa94cf0e?w=600&q=80'
      ]),
      stock: 12,
      featured: 1,
      badge: 'Best Seller'
    },
    {
      name: 'CAP Noir Phantom',
      description: 'Born from the darkness, perfected in elegance. The Noir Phantom features a matte-black PVD coating, luminous hands, and 100m water resistance. The ultimate statement for the modern professional.',
      price: 38500,
      original_price: 49000,
      category: 'Sport Luxury',
      colors: JSON.stringify(['#1a1a1a', '#2c3e50', '#8B0000', '#4a4a4a']),
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1548171915-e79a380a2a4b?w=600&q=80',
        'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=600&q=80'
      ]),
      stock: 8,
      featured: 1,
      badge: 'New Arrival'
    },
    {
      name: 'CAP Heritage Classic',
      description: 'A tribute to timeless craftsmanship. The Heritage Classic blends vintage aesthetics with modern reliability — hand-stitched leather strap, Roman numerals, and an automatic movement that lasts generations.',
      price: 29999,
      original_price: 37000,
      category: 'Classic',
      colors: JSON.stringify(['#8B4513', '#1a1a2e', '#2F4F4F', '#696969']),
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?w=600&q=80',
        'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=600&q=80'
      ]),
      stock: 15,
      featured: 1,
      badge: 'Limited Edition'
    },
    {
      name: 'CAP Velocity Sport',
      description: 'Built for performance, worn for prestige. The Velocity Sport features a chronograph function, ceramic bezel, and military-grade case. From the boardroom to the mountain peak — it never misses a beat.',
      price: 34500,
      original_price: 42000,
      category: 'Sport',
      colors: JSON.stringify(['#FF4500', '#000080', '#006400', '#1a1a1a']),
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=600&q=80',
        'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=600&q=80'
      ]),
      stock: 20,
      featured: 0,
      badge: 'Popular'
    },
    {
      name: 'CAP Aurum Gold',
      description: 'Where wealth meets wrist. The Aurum Gold is plated in 18K gold with a diamond-cut dial pattern. Its dual timezone complications and exhibition caseback make it a collector\'s dream.',
      price: 72000,
      original_price: 90000,
      category: 'Luxury',
      colors: JSON.stringify(['#FFD700', '#DAA520', '#B8860B', '#C0A000']),
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1539874754764-5a96559165b0?w=600&q=80',
        'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&q=80'
      ]),
      stock: 5,
      featured: 1,
      badge: 'Premium'
    },
    {
      name: 'CAP Luna Minimalist',
      description: 'Less is more, perfected. The Luna Minimalist strips everything down to pure elegance — a clean white dial, ultra-thin 6mm case, and a handcrafted Italian leather strap. Quiet confidence at its finest.',
      price: 22500,
      original_price: 28000,
      category: 'Minimalist',
      colors: JSON.stringify(['#FFFFFF', '#F5F5DC', '#E8E8E8', '#D3D3D3']),
      images: JSON.stringify([
        'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=600&q=80',
        'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=600&q=80'
      ]),
      stock: 18,
      featured: 0,
      badge: 'Fan Favorite'
    }
  ];

  products.forEach(p => {
    insert.run(p.name, p.description, p.price, p.original_price, p.category, p.colors, p.images, p.stock, p.featured, p.badge);
  });

  console.log('Database seeded with 6 watches.');
}

module.exports = db;
