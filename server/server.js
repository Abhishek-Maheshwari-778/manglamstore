require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const Product = require('./models/Product');
const Order = require('./models/Order');
const User = require('./models/User');

const app = express();
app.use(cors());
app.use(express.json());

const { verifyToken, verifyAdminOrEmployee } = require('./middleware/auth');
const StoreData = require('./models/StoreData');

// Replace with your MongoDB URI, or use a local one for development
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/manglamstore';

mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB'))
  .catch(err => console.error('MongoDB connection error:', err));


// --- PRODUCT ROUTES ---

// Get all products (live for customers)
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin/Employee: Add a new product
app.post('/api/products', verifyAdminOrEmployee, async (req, res) => {
  try {
    const newProduct = new Product(req.body);
    const savedProduct = await newProduct.save();
    res.status(201).json(savedProduct);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Admin/Employee: Update product (e.g. stock)
app.put('/api/products/:id', verifyAdminOrEmployee, async (req, res) => {
  try {
    const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedProduct);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Admin: Delete product
app.delete('/api/products/:id', verifyAdminOrEmployee, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});


// --- ORDER ROUTES ---

// Customer: Place an order
app.post('/api/orders', async (req, res) => {
  try {
    const { customerRef, items, totalAmount, customerName, phone, address } = req.body;
    
    // Generate order ID (e.g., ORD-1234)
    const orderId = `ORD-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder = new Order({
      orderId,
      customerRef,
      customerName,
      phone,
      address,
      items,
      totalAmount
    });
    
    const savedOrder = await newOrder.save();

    // If customer is logged in, link order to their history
    if (customerRef) {
      await User.findByIdAndUpdate(customerRef, { $push: { orders: savedOrder._id } });
    }

    res.status(201).json(savedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Admin/Employee: Get all orders
app.get('/api/orders', verifyAdminOrEmployee, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Customer: Get specific user's orders (Order History)
app.get('/api/orders/user/:userId', verifyToken, async (req, res) => {
  try {
    const orders = await Order.find({ customerRef: req.params.userId }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin/Employee: Update order status
app.put('/api/orders/:id', verifyAdminOrEmployee, async (req, res) => {
  try {
    const updatedOrder = await Order.findByIdAndUpdate(
      req.params.id, 
      { status: req.body.status }, 
      { new: true }
    );
    res.json(updatedOrder);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});


// --- USER ROUTES ---

// Sync Firebase user to MongoDB on login/signup
app.post('/api/users/sync', async (req, res) => {
  try {
    const { firebaseUid, email, name, phone, address, role } = req.body;
    
    let user = await User.findOne({ firebaseUid });
    if (!user) {
      // Create new user
      user = new User({ firebaseUid, email, name, phone, address, role });
      await user.save();
    } else {
      // Update if needed (optional)
      user.name = name || user.name;
      user.phone = phone || user.phone;
      user.address = address || user.address;
      user.role = role || user.role;
      await user.save();
    }
    
    res.json(user);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});


// Fetch all store data (Banners, Collections, etc.)
app.get('/api/storedata/:type', async (req, res) => {
  try {
    const data = await StoreData.find({ type: req.params.type });
    res.json(data.map(d => d.data));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update User Cart
app.put('/api/users/cart', verifyToken, async (req, res) => {
  try {
    await User.findOneAndUpdate(
      { firebaseUid: req.user.uid }, 
      { cart: req.body.cart }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update User Wishlist
app.put('/api/users/wishlist', verifyToken, async (req, res) => {
  try {
    await User.findOneAndUpdate(
      { firebaseUid: req.user.uid }, 
      { wishlist: req.body.wishlist }
    );
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

const PORT = process.env.PORT || 5000;
if (process.env.NODE_ENV !== 'production') {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
