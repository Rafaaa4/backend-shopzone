import mysql from 'mysql2/promise';

// MySQL connection configuration (XAMPP)
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',
  port: 3306
};

let pool;

async function getPool() {
  if (!pool) {
    pool = mysql.createPool(dbConfig);
    await initializeDatabase();
  }
  return pool;
}

async function initializeDatabase() {
  const connection = await pool.getConnection();
  try {
    // Create database if not exists
    await connection.query('CREATE DATABASE IF NOT EXISTS shopzone');
    await connection.query('USE shopzone');

    // Check and update users table
    const [userColumns] = await connection.query('SHOW COLUMNS FROM users LIKE "role"');
    if (userColumns.length === 0) {
      await connection.query('ALTER TABLE users ADD COLUMN role ENUM("user", "admin") DEFAULT "user"');
    }

    // Create products table if not exists
    await connection.query(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) NOT NULL,
        image VARCHAR(500),
        category VARCHAR(100),
        stock INT DEFAULT 0,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    // Create orders table if not exists
    await connection.query(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        userId INT NOT NULL,
        customerName VARCHAR(255) NOT NULL,
        phone VARCHAR(50) NOT NULL,
        address TEXT NOT NULL,
        total DECIMAL(10,2) NOT NULL,
        status ENUM("pending", "confirmed", "delivered", "cancelled") DEFAULT "pending",
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id)
      )
    `);

    // Create order_items table if not exists
    await connection.query(`
      CREATE TABLE IF NOT EXISTS order_items (
        id INT AUTO_INCREMENT PRIMARY KEY,
        orderId INT NOT NULL,
        productId INT NOT NULL,
        productName VARCHAR(255) NOT NULL,
        price DECIMAL(10,2) NOT NULL,
        quantity INT NOT NULL,
        FOREIGN KEY (orderId) REFERENCES orders(id)
      )
    `);

    // Insert default admin user if not exists
    const [adminExists] = await connection.query("SELECT id FROM users WHERE email = 'admin@shopzone.com'");
    if (adminExists.length === 0) {
      const bcrypt = await import('bcrypt');
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await connection.query(
        'INSERT INTO users (email, password, name, role) VALUES (?, ?, ?, ?)',
        ['admin@shopzone.com', hashedPassword, 'Administrator', 'admin']
      );
      console.log('Admin user created: admin@shopzone.com / admin123');
    }

    // Insert sample products if empty
    const [productsExist] = await connection.query('SELECT COUNT(*) as count FROM products');
    if (productsExist[0].count === 0) {
      const sampleProducts = [
        ['Wireless Headphones', 'Premium noise-cancelling wireless headphones', 199.99, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400', 'Electronics', 50],
        ['Smart Watch', 'Fitness tracker with heart rate monitor', 299.99, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400', 'Electronics', 30],
        ['Running Shoes', 'Comfortable athletic shoes for running', 89.99, 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400', 'Sports', 100],
        ['Laptop Backpack', 'Waterproof backpack for laptops up to 15 inches', 59.99, 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400', 'Accessories', 75],
        ['Bluetooth Speaker', 'Portable speaker with 20-hour battery life', 79.99, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400', 'Electronics', 60],
        ['Sunglasses', 'UV protection polarized sunglasses', 149.99, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400', 'Accessories', 45]
      ];
      
      for (const product of sampleProducts) {
        await connection.query(
          'INSERT INTO products (name, description, price, image, category, stock) VALUES (?, ?, ?, ?, ?, ?)',
          product
        );
      }
      console.log('Sample products added');
    }

    console.log('MySQL database ready');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  } finally {
    connection.release();
  }
}

// User operations
export async function createUser(email, password) {
  const pool = await getPool();
  const [result] = await pool.query(
    'INSERT INTO users (email, password) VALUES (?, ?)',
    [email, password]
  );
  return { id: result.insertId, email };
}

export async function findUserByEmail(email) {
  const pool = await getPool();
  const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0] || null;
}

export async function findUserById(id) {
  const pool = await getPool();
  const [rows] = await pool.query(
    'SELECT id, email, name, phone, address, role, createdAt FROM users WHERE id = ?',
    [id]
  );
  return rows[0] || null;
}

export async function updateUserProfile(id, name, phone, address) {
  const pool = await getPool();
  await pool.query(
    'UPDATE users SET name = ?, phone = ?, address = ? WHERE id = ?',
    [name, phone, address, id]
  );
  return { id, name, phone, address };
}

// Product operations
export async function getAllProducts() {
  const pool = await getPool();
  const [rows] = await pool.query('SELECT * FROM products ORDER BY createdAt DESC');
  return rows;
}

export async function getProductById(id) {
  const pool = await getPool();
  const [rows] = await pool.query('SELECT * FROM products WHERE id = ?', [id]);
  return rows[0] || null;
}

export async function createProduct(name, description, price, image, category, stock) {
  const pool = await getPool();
  const [result] = await pool.query(
    'INSERT INTO products (name, description, price, image, category, stock) VALUES (?, ?, ?, ?, ?, ?)',
    [name, description, price, image, category, stock]
  );
  return { id: result.insertId, name, description, price, image, category, stock };
}

export async function updateProduct(id, name, description, price, image, category, stock) {
  const pool = await getPool();
  await pool.query(
    'UPDATE products SET name = ?, description = ?, price = ?, image = ?, category = ?, stock = ? WHERE id = ?',
    [name, description, price, image, category, stock, id]
  );
  return { id, name, description, price, image, category, stock };
}

export async function deleteProduct(id) {
  const pool = await getPool();
  await pool.query('DELETE FROM products WHERE id = ?', [id]);
  return { success: true };
}

// Order operations
export async function createOrder(userId, customerName, phone, address, total, items) {
  const pool = await getPool();
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    const [result] = await connection.query(
      'INSERT INTO orders (userId, customerName, phone, address, total) VALUES (?, ?, ?, ?, ?)',
      [userId, customerName, phone, address, total]
    );
    
    const orderId = result.insertId;
    
    // Insert order items
    for (const item of items) {
      await connection.query(
        'INSERT INTO order_items (orderId, productId, productName, price, quantity) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.productId, item.name, item.price, item.quantity]
      );
    }
    
    await connection.commit();
    
    return { id: orderId, userId, customerName, phone, address, total, items };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function getAllOrders() {
  const pool = await getPool();
  const [rows] = await pool.query(`
    SELECT o.*, u.email as userEmail 
    FROM orders o 
    LEFT JOIN users u ON o.userId = u.id 
    ORDER BY o.createdAt DESC
  `);
  return rows;
}

export async function getUserOrders(userId) {
  const pool = await getPool();
  const [rows] = await pool.query(
    'SELECT * FROM orders WHERE userId = ? ORDER BY createdAt DESC',
    [userId]
  );
  return rows;
}

export async function updateOrderStatus(orderId, status) {
  const pool = await getPool();
  await pool.query('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
  return { success: true, orderId, status };
}

export async function getOrderItems(orderId) {
  const pool = await getPool();
  const [rows] = await pool.query(
    'SELECT * FROM order_items WHERE orderId = ?',
    [orderId]
  );
  return rows;
}

// Initialize on import
getPool().catch(console.error);

export default { getPool };
