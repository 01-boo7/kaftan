const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const session = require('express-session');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Session Configuration
app.use(session({
    secret: process.env.SESSION_SECRET || 'kaftan-secret-key-123',
    resave: false,
    saveUninitialized: true,
    cookie: { secure: false } // Set to true if using HTTPS in production
}));

// Data paths
const PRODUCTS_FILE = path.join(__dirname, 'data', 'products.json');
const ORDERS_FILE = path.join(__dirname, 'data', 'orders.json');

// Ensure orders file exists
if (!fs.existsSync(ORDERS_FILE)) {
    fs.writeFileSync(ORDERS_FILE, '[]', 'utf8');
}

// --- Auth Middleware ---
const onlyAdmin = (req, res, next) => {
    if (req.session.logged) {
        return next();
    }
    // For API requests, return 401. For page requests, redirect to login.
    if (req.path.startsWith('/api/')) {
        return res.status(401).json({ error: 'Not authorized' });
    }
    res.redirect('/login.html');
};

// --- Auth Routes ---

// POST /api/login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;

    if (username === 'admin' && password === '1234') {
        req.session.logged = true;
        return res.json({ success: true });
    }

    res.status(401).json({ error: 'Invalid credentials' });
});

// POST /api/logout
app.post('/api/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            return res.status(500).json({ error: 'Could not log out' });
        }
        res.json({ success: true });
    });
});

// --- Protected Dashboard Route ---
app.get('/dashboard.html', onlyAdmin, (req, res) => {
    // Prevent caching to ensure auth is always checked
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.sendFile(path.join(__dirname, 'dashboard.html'));
});

// --- Static Files ---
// Serve static files (css, js, images, public html)
app.use(express.static(path.join(__dirname)));

// --- Public API Routes (No Auth Required) ---

// GET /api/products - Public for Store
app.get('/api/products', (req, res) => {
    fs.readFile(PRODUCTS_FILE, 'utf8', (err, data) => {
        if (err) {
            console.error('Error reading products file:', err);
            return res.status(500).json({ error: 'Failed to load products' });
        }
        try {
            const products = JSON.parse(data);
            res.json(products);
        } catch (parseError) {
            console.error('Error parsing products JSON:', parseError);
            res.status(500).json({ error: 'Invalid product data' });
        }
    });
});

// POST /api/order - Public for Customers
app.post('/api/order', (req, res) => {
    const newOrder = req.body;

    // Basic validation
    if (!newOrder || !newOrder.product || !newOrder.customer) {
        return res.status(400).json({ error: 'Invalid order data' });
    }

    // Add server-side fields
    newOrder.id = Date.now();
    newOrder.status = 'pending';
    newOrder.createdAt = new Date().toISOString();

    fs.readFile(ORDERS_FILE, 'utf8', (err, data) => {
        let orders = [];
        if (!err && data) {
            try {
                orders = JSON.parse(data);
            } catch (e) {
                console.error('Error parsing orders file, starting fresh.');
            }
        }

        orders.push(newOrder);

        fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), (writeErr) => {
            if (writeErr) {
                console.error('Error writing order:', writeErr);
                return res.status(500).json({ error: 'Failed to save order' });
            }
            console.log(`New order received: ${newOrder.id}`);
            res.status(201).json({ message: 'Order placed successfully', orderId: newOrder.id });
        });
    });
});

// --- Protected Admin API Routes (Session Auth Required) ---

// GET /api/orders - Protected
app.get('/api/orders', onlyAdmin, (req, res) => {
    fs.readFile(ORDERS_FILE, 'utf8', (err, data) => {
        if (err) {
            return res.status(500).json({ error: 'Failed to load orders' });
        }
        try {
            const orders = JSON.parse(data);
            res.json(orders);
        } catch (e) {
            res.json([]);
        }
    });
});

// PUT /api/orders/:id - Protected
app.put('/api/orders/:id', onlyAdmin, (req, res) => {
    const orderId = parseInt(req.params.id);
    const { status } = req.body;

    fs.readFile(ORDERS_FILE, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ error: 'Error reading orders' });

        let orders = JSON.parse(data);
        const orderIndex = orders.findIndex(o => o.id === orderId);

        if (orderIndex === -1) return res.status(404).json({ error: 'Order not found' });

        orders[orderIndex].status = status;

        fs.writeFile(ORDERS_FILE, JSON.stringify(orders, null, 2), (writeErr) => {
            if (writeErr) return res.status(500).json({ error: 'Error updating order' });
            res.json({ success: true });
        });
    });
});

// POST /api/products - Protected
app.post('/api/products', onlyAdmin, (req, res) => {
    const newProduct = req.body;

    fs.readFile(PRODUCTS_FILE, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ error: 'Error reading products' });

        let products = JSON.parse(data);
        // Generate new ID
        const maxId = products.reduce((max, p) => p.id > max ? p.id : max, 0);
        newProduct.id = maxId + 1;

        products.push(newProduct);

        fs.writeFile(PRODUCTS_FILE, JSON.stringify(products, null, 2), (writeErr) => {
            if (writeErr) return res.status(500).json({ error: 'Error saving product' });
            res.json({ success: true, product: newProduct });
        });
    });
});

// PUT /api/products/:id - Protected
app.put('/api/products/:id', onlyAdmin, (req, res) => {
    const productId = parseInt(req.params.id);
    const updatedData = req.body;

    fs.readFile(PRODUCTS_FILE, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ error: 'Error reading products' });

        let products = JSON.parse(data);
        const index = products.findIndex(p => p.id === productId);

        if (index === -1) return res.status(404).json({ error: 'Product not found' });

        products[index] = { ...products[index], ...updatedData };

        fs.writeFile(PRODUCTS_FILE, JSON.stringify(products, null, 2), (writeErr) => {
            if (writeErr) return res.status(500).json({ error: 'Error updating product' });
            res.json({ success: true });
        });
    });
});

// DELETE /api/products/:id - Protected
app.delete('/api/products/:id', onlyAdmin, (req, res) => {
    const productId = parseInt(req.params.id);

    fs.readFile(PRODUCTS_FILE, 'utf8', (err, data) => {
        if (err) return res.status(500).json({ error: 'Error reading products' });

        let products = JSON.parse(data);
        const filteredProducts = products.filter(p => p.id !== productId);

        fs.writeFile(PRODUCTS_FILE, JSON.stringify(filteredProducts, null, 2), (writeErr) => {
            if (writeErr) return res.status(500).json({ error: 'Error deleting product' });
            res.json({ success: true });
        });
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
