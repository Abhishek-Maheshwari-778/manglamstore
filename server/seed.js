require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/manglamstore';

// We can just use dummy data for now
const dummyProducts = [
  {
    "title": "Men's Premium Trouser Casual Wear",
    "department": "MEN'S",
    "wearType": "Casual Wear",
    "subCategory": "Trouser",
    "season": "festive",
    "price": 1999,
    "originalPrice": 3719,
    "discount": "46% OFF",
    "image": "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&auto=format&fit=crop",
    "colors": ["Warm Beige", "Olive Green"],
    "sizes": ["S", "M", "L", "XL"],
    "stock": 24
  },
  {
    "title": "Ladies Festive Kurti Set",
    "department": "LADIES",
    "wearType": "Party Wear",
    "subCategory": "Kurti-set",
    "season": "festive",
    "price": 2499,
    "originalPrice": 4000,
    "discount": "38% OFF",
    "image": "https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&auto=format&fit=crop",
    "colors": ["Dusty Rose", "Plum Maroon"],
    "sizes": ["M", "L", "XL", "XXL"],
    "stock": 15
  }
];

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB. Seeding database...');
    await Product.deleteMany({});
    await Product.insertMany(dummyProducts);
    console.log('Database seeded with dummy products!');
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
