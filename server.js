const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 80;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Conexión a MySQL
const db = mysql.createConnection({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASS || '',
  database: process.env.DB_NAME || 'inventory_demo'
});

db.connect(err => {
  if (err) {
    console.error('❌ Error conectando a MySQL:', err.message);
    process.exit(1);
  }
  console.log('✅ Conectado a MySQL');
});

// Crear tabla si no existe
db.query(`
  CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    category VARCHAR(255) NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
  )
`, err => {
  if (err) throw err;
  console.log('📦 Tabla "products" lista');
});

// Insertar datos iniciales si no hay productos
db.query('SELECT COUNT(*) AS count FROM products', (err, result) => {
  if (err) throw err;
  if (result[0].count === 0) {
    const sampleProducts = [
      ['Laptop Pro', 'Electronics', 15, 1299.99, 'High-performance laptop'],
      ['Wireless Mouse', 'Electronics', 45, 29.99, 'Ergonomic wireless mouse'],
      ['Office Chair', 'Furniture', 8, 199.99, 'Comfortable office chair'],
      ['Coffee Beans', 'Food', 120, 12.99, 'Premium coffee beans'],
      ['Notebook Set', 'Office Supplies', 200, 8.99, 'Pack of 3 notebooks']
    ];

    db.query(
      'INSERT INTO products (name, category, quantity, price, description) VALUES ?',
      [sampleProducts],
      err => {
        if (err) throw err;
        console.log('🌱 Datos de ejemplo insertados');
      }
    );
  }
});

// API Routes
app.get('/api/products', (req, res) => {
  db.query('SELECT * FROM products ORDER BY created_at DESC', (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.get('/api/products/:id', (req, res) => {
  const { id } = req.params;
  db.query('SELECT * FROM products WHERE id = ?', [id], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    if (rows.length === 0) return res.status(404).json({ error: 'Product not found' });
    res.json(rows[0]);
  });
});

app.post('/api/products', (req, res) => {
  const { name, category, quantity, price, description } = req.body;

  if (!name || !category || quantity === undefined || price === undefined) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  db.query(
    'INSERT INTO products (name, category, quantity, price, description) VALUES (?, ?, ?, ?, ?)',
    [name, category, quantity, price, description],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: result.insertId, message: 'Product created successfully' });
    }
  );
});

app.put('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const { name, category, quantity, price, description } = req.body;

  db.query(
    'UPDATE products SET name=?, category=?, quantity=?, price=?, description=?, updated_at=CURRENT_TIMESTAMP WHERE id=?',
    [name, category, quantity, price, description, id],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      if (result.affectedRows === 0) return res.status(404).json({ error: 'Product not found' });
      res.json({ message: 'Product updated successfully' });
    }
  );
});

app.delete('/api/products/:id', (req, res) => {
  const { id } = req.params;

  db.query('DELETE FROM products WHERE id=?', [id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    if (result.affectedRows === 0) return res.status(404).json({ error: 'Product not found' });
    res.json({ message: 'Product deleted successfully' });
  });
});

// Dashboard stats
app.get('/api/stats', (req, res) => {
  db.query(`
    SELECT 
      COUNT(*) as total_products,
      SUM(quantity) as total_items,
      COUNT(DISTINCT category) as categories,
      SUM(quantity * price) as total_value
    FROM products
  `, (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows[0]);
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});

