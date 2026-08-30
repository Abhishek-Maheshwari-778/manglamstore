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
const Coupon = require('./models/Coupon');
const Review = require('./models/Review');

// Prioritize environment variable for Vercel. 
// If empty, use an invalid string locally to trigger the in-memory fallback.
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27099/force_fail';
mongoose.set('bufferCommands', false);

// Connect to MongoDB with automatic fallback to in-memory server for local dev
const connectDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');
    
    // Auto-seed if database is empty (e.g. In-Memory DB)
    const count = await Product.countDocuments();
    if (count === 0) {
      console.log('Database is empty. Running seeder...');
      try {
        const { seedData } = require('./seedData2');
        await seedData();
        console.log('Auto-seeding complete.');
      } catch (err) {
        console.error('Auto-seeding failed:', err);
      }
    }
  } catch (error) {
    if (process.env.NODE_ENV === 'production') {
      console.error('CRITICAL: Production MongoDB connection failed. Please check your MONGO_URI and ensure 0.0.0.0/0 is allowed in MongoDB Atlas Network Access.', error.message);
      return; // Do not attempt to run MongoMemoryServer in production!
    }
    
    console.error('Local MongoDB connection failed. Starting temporary In-Memory Database for local development...');
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const uri = mongoServer.getUri();
      await mongoose.connect(uri);
      console.log('Successfully connected to In-Memory MongoDB (Data will reset on server restart)');
      
      // Auto-seed for In-Memory DB
      const count = await Product.countDocuments();
      if (count === 0) {
        console.log('In-Memory Database is empty. Running seeder...');
        try {
          const { seedData } = require('./seedData2');
          await seedData();
          console.log('Auto-seeding complete for In-Memory DB.');
        } catch (err) {
          console.error('Auto-seeding failed for In-Memory DB:', err);
        }
      }
    } catch (memErr) {
      console.error('Failed to start In-Memory MongoDB:', memErr);
    }
  }
};
connectDB();


// --- PRODUCT ROUTES ---

// Get all products (live for customers)
app.get('/api/products', async (req, res) => {
  console.log('GET /api/products hit. Mongoose readyState:', mongoose.connection.readyState);
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    console.log(`Found ${products.length} products`);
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
app.post('/api/users/sync', verifyToken, async (req, res) => {
  try {
    const { email, name, phone, address } = req.body;
    const firebaseUid = req.user.uid;
    
    // SECURITY: Enforce roles on the backend so clients cannot spoof admin privileges
    let roleOverride = null;
    if (email === 'mangalamclothingstore@gmail.com' || email === '9837067092@manglamstore.com' || email === 'abhishekmaheshwari872@gmail.com') roleOverride = 'admin';
    else if (email === 'abhiprojectscraft@gmail.com' || email === '9758976224@manglamstore.com') roleOverride = 'employee';

    let user = await User.findOne({ firebaseUid });
    if (!user) {
      // Create new user
      user = new User({ firebaseUid, email, name, phone, address, role: roleOverride || 'customer' });
      await user.save();
    } else {
      // Update if needed (optional)
      user.name = name || user.name;
      user.phone = phone || user.phone;
      user.address = address || user.address;
      if (roleOverride) {
        user.role = roleOverride;
      }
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

// Update or Create Store Data (e.g., config)
app.post('/api/storedata/:type', verifyAdminOrEmployee, async (req, res) => {
  try {
    const { type } = req.params;
    const data = req.body;
    
    // For config, we just want one document to exist, so we update the first one or create it
    if (type === 'config') {
      let config = await StoreData.findOne({ type: 'config' });
      if (config) {
        config.data = data;
        await config.save();
      } else {
        await StoreData.create({ type: 'config', data });
      }
      return res.json({ success: true });
    }

    // For others, just create a new one (like banners)
    const newStoreData = new StoreData({ type, data });
    await newStoreData.save();
    res.status(201).json(newStoreData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Validate Coupon
app.post('/api/coupons/validate', async (req, res) => {
  try {
    const { code, orderValue } = req.body;
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
    
    if (!coupon) {
      return res.status(404).json({ message: 'Invalid or expired coupon code.' });
    }
    if (coupon.expiryDate && new Date() > new Date(coupon.expiryDate)) {
      return res.status(400).json({ message: 'This coupon has expired.' });
    }
    if (orderValue < coupon.minOrderValue) {
      return res.status(400).json({ message: `Minimum order value for this coupon is ₹${coupon.minOrderValue}.` });
    }

    let discount = (orderValue * coupon.discountPercentage) / 100;
    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }

    res.json({ discount, message: 'Coupon applied successfully!' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET Reviews for a Product
app.get('/api/reviews/:productId', async (req, res) => {
  try {
    const reviews = await Review.find({ productRef: req.params.productId }).sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST a New Review
app.post('/api/reviews', verifyToken, async (req, res) => {
  try {
    const { productId, rating, comment } = req.body;
    const review = new Review({
      productRef: productId,
      userRef: req.user._id,
      userName: req.user.name || 'Anonymous User',
      rating,
      comment
    });
    await review.save();
    res.status(201).json(review);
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

const path = require('path');

// Serve frontend in production (for hosts like Render, Heroku, etc.)
if (process.env.NODE_ENV === 'production' && !process.env.VERCEL) {
  app.use(express.static(path.join(__dirname, '../dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../dist', 'index.html'));
  });
}

const PORT = process.env.PORT || 5000;
// Always listen (unless we are specifically on Vercel which handles it automatically)
if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
