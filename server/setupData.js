require('dotenv').config();
const mongoose = require('mongoose');
const Product = require('./models/Product');
const StoreData = require('./models/StoreData');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/manglamstore';

const initialCategories = [
  { "id": "CAT-1", "name": "MEN'S" },
  { "id": "CAT-2", "name": "LADIES" },
  { "id": "CAT-3", "name": "KID'S" }
];

const trendingCollections = [
  {
    "id": "COL-1",
    "title": "MEN'S CASUAL & PARTY SHIRTS",
    "subtitle": "Premium Linen & Satin Drops",
    "dept": "MEN'S",
    "image": "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=800&auto=format&fit=crop"
  }
];

const offers = [
  {
    "id": "OFFER-1",
    "title": "BILSI DIWALI & WEDDING DHAMAKA",
    "badge": "FESTIVE SALE",
    "discountText": "UP TO 50% OFF ON KURTI SETS & SUITS",
    "description": "Special Bilsi local discount on all Party Wear Kurtis, Men's Blazers, and Kids Suits.",
    "bgGradient": "linear-gradient(135deg, #7a004b, #9e0061)"
  }
];

const banners = [
  { id: '1', type: 'Hero', imageUrl: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=1200' }
];

mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('Connected to MongoDB. Running complete setup script...');
    
    // Clear old store data
    await StoreData.deleteMany({});
    
    // Insert new store data
    const storeDataEntries = [];
    
    initialCategories.forEach(c => storeDataEntries.push({ type: 'category', data: c }));
    trendingCollections.forEach(c => storeDataEntries.push({ type: 'collection', data: c }));
    offers.forEach(o => storeDataEntries.push({ type: 'offer', data: o }));
    banners.forEach(b => storeDataEntries.push({ type: 'banner', data: b }));

    await StoreData.insertMany(storeDataEntries);
    
    console.log('Setup script completed successfully! MongoDB is populated with initial store data.');
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
