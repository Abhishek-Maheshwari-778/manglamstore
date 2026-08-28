require('dotenv').config();
const mongoose = require('mongoose');
const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const User = require('./models/User');
const Product = require('./models/Product');
const Order = require('./models/Order');

const seedData = async () => {
  try {
    // 1. Initialize Firebase Admin if not already initialized
    try {
      getAuth();
    } catch (e) {
      const serviceAccount = require('./serviceAccountKey.js');
      initializeApp({ credential: cert(serviceAccount) });
      console.log("Firebase Admin Initialized in Seeder");
    }

    // 2. Connect to MongoDB if not already connected
    if (mongoose.connection.readyState === 0) {
      await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/manglamstore');
      console.log('Connected to MongoDB in Seeder');
    }

    // 3. Define Users
    const usersData = [
      { email: '9837067092@manglamstore.com', phone: '9837067092', password: 'abhi123456', role: 'admin', name: 'Abhishek Maheshwari', address: 'Main Branch' },
      { email: '9758976224@manglamstore.com', phone: '9758976224', password: 'prince123456', role: 'employee', name: 'Prince', address: 'Store Location' },
      { email: '9876501234@manglamstore.com', phone: '9876501234', password: 'Password123!', role: 'customer', name: 'Aarav Sharma', address: 'Ghaziabad, UP' },
      { email: '9811224455@manglamstore.com', phone: '9811224455', password: 'Password123!', role: 'customer', name: 'Pooja Verma', address: 'Near Ramleela Ground, Bilsi' },
      { email: '9456738921@manglamstore.com', phone: '9456738921', password: 'Password123!', role: 'customer', name: 'Rohan Gupta', address: 'Civil Lines, Bareilly' },
      { email: '9998887776@manglamstore.com', phone: '9998887776', password: 'Password123!', role: 'customer', name: 'Neha Singh', address: 'Vasant Vihar, New Delhi' }
    ];

    const dbUsersMap = {};

    // 4. Create Users
    for (const account of usersData) {
      let userRecord;
      try {
        userRecord = await getAuth().createUser({
          email: account.email,
          password: account.password,
          displayName: account.name,
          emailVerified: true
        });
        console.log(`Created Firebase user: ${account.name}`);
      } catch (err) {
        if (err.code === 'auth/email-already-exists') {
          console.log(`Firebase user ${account.name} exists.`);
          userRecord = await getAuth().getUserByEmail(account.email);
          await getAuth().updateUser(userRecord.uid, { password: account.password });
        } else {
          throw err;
        }
      }

      let dbUser = await User.findOne({ email: account.email });
      if (!dbUser) {
        dbUser = await User.create({
          firebaseUid: userRecord.uid,
          email: account.email,
          displayName: account.name,
          role: account.role,
          phone: account.phone
        });
      } else {
         dbUser.role = account.role;
         dbUser.phone = account.phone;
         await dbUser.save();
      }
      dbUsersMap[account.phone] = dbUser;
    }

    // 5. Create Rich Products
    await Product.deleteMany({}); // clear for fresh rich data
    console.log("Cleared old products");

    const newProducts = [
      {
        title: "Men's Premium Party Wear Shirt",
        cardTitle: "Party Wear Shirt",
        cardBadge: "BESTSELLER",
        department: "MEN'S",
        subCategory: "Shirts",
        wearType: "Party Wear",
        price: 1299,
        originalPrice: 2499,
        discount: "48% OFF",
        stock: 50,
        image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600",
        gallery: [
          "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600",
          "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600",
          "https://www.youtube.com/watch?v=1F3hm6MfR1k" // Rich Youtube Video
        ],
        variants: [
          { size: "M", color: "Navy Blue", price: 1299 },
          { size: "L", color: "Navy Blue", price: 1299 },
          { size: "XL", color: "Black", price: 1399 }
        ],
        colors: ["Navy Blue", "Black"],
        sizes: ["M", "L", "XL"],
        aPlusContent: "Premium cotton blend fabric, slim fit, perfect for evening parties."
      },
      {
        title: "Ladies Festive Designer Kurti",
        cardTitle: "Designer Kurti",
        cardBadge: "HOT DEAL",
        department: "LADIES",
        subCategory: "Kurti",
        wearType: "Festive Wear",
        price: 1899,
        originalPrice: 3500,
        discount: "45% OFF",
        stock: 35,
        image: "https://images.unsplash.com/photo-1583391733958-650fac5fa4b4?w=600",
        gallery: [
          "https://images.unsplash.com/photo-1583391733958-650fac5fa4b4?w=600",
          "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600",
          "https://www.youtube.com/watch?v=Jb8jS2k_Qf8" // Festive Clothing Video
        ],
        variants: [
          { size: "S", color: "Maroon", price: 1899 },
          { size: "M", color: "Maroon", price: 1899 },
          { size: "L", color: "Emerald Green", price: 1999 }
        ],
        colors: ["Maroon", "Emerald Green"],
        sizes: ["S", "M", "L"],
        aPlusContent: "Hand-embroidered festive kurti with palazzo set."
      },
      {
        title: "Kid's Formal Suit Set",
        cardTitle: "Kid's Suit",
        cardBadge: "NEW ARRIVAL",
        department: "KID'S",
        subCategory: "Suit",
        wearType: "Formal Wear",
        price: 2499,
        originalPrice: 4000,
        discount: "37% OFF",
        stock: 20,
        image: "https://images.unsplash.com/photo-1519238263530-99b50b5560b4?w=600",
        gallery: [
          "https://images.unsplash.com/photo-1519238263530-99b50b5560b4?w=600",
          "https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=600"
        ],
        variants: [
          { size: "3-4 Yrs", color: "Grey", price: 2499 },
          { size: "5-6 Yrs", color: "Navy", price: 2599 }
        ],
        colors: ["Grey", "Navy"],
        sizes: ["3-4 Yrs", "5-6 Yrs"],
        aPlusContent: "Complete 3-piece formal suit for boys."
      },
      {
        title: "Ladies Floral Coord-set",
        cardTitle: "Coord Set",
        department: "LADIES",
        subCategory: "Sets",
        wearType: "Casual Wear",
        price: 1499,
        originalPrice: 2000,
        discount: "25% OFF",
        stock: 45,
        image: "https://images.unsplash.com/photo-1550614000-4b95d4ed4461?w=600",
        gallery: [
          "https://images.unsplash.com/photo-1550614000-4b95d4ed4461?w=600",
          "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=600",
          "https://www.youtube.com/watch?v=Lq2Oq_s61pQ" // Fashion Video
        ],
        variants: [
          { size: "M", color: "Floral Print", price: 1499 },
          { size: "L", color: "Floral Print", price: 1499 }
        ],
        colors: ["Floral Print"],
        sizes: ["M", "L"],
        aPlusContent: "Breezy summer coord set."
      },
      {
        title: "Men's Casual Denim Jeans",
        cardTitle: "Men's Jeans",
        department: "MEN'S",
        subCategory: "Jeans",
        wearType: "Casual Wear",
        price: 999,
        originalPrice: 1999,
        discount: "50% OFF",
        stock: 100,
        image: "https://images.unsplash.com/photo-1542272604-780c8d5215fa?w=600",
        gallery: [
          "https://images.unsplash.com/photo-1542272604-780c8d5215fa?w=600",
          "https://images.unsplash.com/photo-1604176354204-9268737828e4?w=600"
        ],
        variants: [
          { size: "30", color: "Light Blue", price: 999 },
          { size: "32", color: "Dark Blue", price: 999 },
          { size: "34", color: "Black", price: 1099 }
        ],
        colors: ["Light Blue", "Dark Blue", "Black"],
        sizes: ["30", "32", "34"],
        aPlusContent: "Stretchable rugged denim."
      },
      {
        title: "Men's Winter Hoodie",
        cardTitle: "Men's Hoodie",
        department: "MEN'S",
        subCategory: "Hoodie",
        wearType: "Winter Wear",
        price: 1199,
        originalPrice: 2200,
        discount: "45% OFF",
        stock: 60,
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600",
        gallery: [
          "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=600"
        ],
        variants: [
          { size: "L", color: "Red", price: 1199 },
          { size: "XL", color: "Red", price: 1199 }
        ],
        colors: ["Red"],
        sizes: ["L", "XL"],
        aPlusContent: "Fleece-lined warm winter hoodie."
      },
      {
        title: "Ladies Casual Top",
        cardTitle: "Casual Top",
        department: "LADIES",
        subCategory: "Top",
        wearType: "Casual Wear",
        price: 699,
        originalPrice: 1200,
        discount: "40% OFF",
        stock: 120,
        image: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600",
        gallery: [
          "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=600",
          "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600"
        ],
        variants: [
          { size: "S", color: "White", price: 699 },
          { size: "M", color: "White", price: 699 },
          { size: "M", color: "Pink", price: 699 }
        ],
        colors: ["White", "Pink"],
        sizes: ["S", "M"],
        aPlusContent: "Everyday casual cotton top."
      }
    ];

    const insertedProducts = await Product.insertMany(newProducts);
    console.log(`Inserted ${insertedProducts.length} rich products.`);

    const getProd = (titleMatch) => insertedProducts.find(p => p.title.includes(titleMatch));

    // 6. Create Orders
    await Order.deleteMany({});
    console.log("Cleared old orders");

    const newOrders = [
      {
        orderId: `ORD-${Math.floor(Math.random()*10000)}`,
        customerName: 'Aarav Sharma',
        customerRef: dbUsersMap['9876501234']._id,
        phone: '9876501234',
        address: 'Ghaziabad, UP',
        items: [
          { title: "Men's Party Wear Shirt", qty: 1, price: 1299 },
          { title: "Kid's Suit", qty: 1, price: 2499 }
        ],
        totalAmount: 3798,
        status: 'Processing',
        date: new Date()
      },
      {
        orderId: `ORD-${Math.floor(Math.random()*10000)}`,
        customerName: 'Pooja Verma',
        customerRef: dbUsersMap['9811224455']._id,
        phone: '9811224455',
        address: 'Near Ramleela Ground, Bilsi',
        items: [
          { title: "Ladies Festive Kurti", qty: 1, price: 1899 },
          { title: "Casual Top", qty: 1, price: 699 }
        ],
        totalAmount: 2598,
        status: 'Shipped',
        date: new Date(Date.now() - 86400000)
      },
      {
        orderId: `ORD-${Math.floor(Math.random()*10000)}`,
        customerName: 'Rohan Gupta',
        customerRef: dbUsersMap['9456738921']._id,
        phone: '9456738921',
        address: 'Civil Lines, Bareilly',
        items: [
          { title: "Men's Jeans", qty: 1, price: 999 },
          { title: "Men's Hoodie", qty: 1, price: 1199 }
        ],
        totalAmount: 2198,
        status: 'Delivered',
        date: new Date(Date.now() - 3*86400000)
      },
      {
        orderId: `ORD-${Math.floor(Math.random()*10000)}`,
        customerName: 'Neha Singh',
        customerRef: dbUsersMap['9998887776']._id,
        phone: '9998887776',
        address: 'Vasant Vihar, New Delhi',
        items: [
          { title: "Ladies Coord-set", qty: 1, price: 1499 }
        ],
        totalAmount: 1499,
        status: 'Processing',
        date: new Date()
      }
    ];

    await Order.insertMany(newOrders);
    console.log(`Inserted ${newOrders.length} specific orders.`);

    console.log('✅ Seed Data 2 Complete!');
  } catch (error) {
    console.error('Error seeding data:', error);
    throw error;
  }
};

module.exports = { seedData };

// If run directly, execute the function
if (require.main === module) {
  seedData();
}
