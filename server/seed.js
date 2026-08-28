const mongoose = require('mongoose');
const Product = require('./models/Product');
const Order = require('./models/Order');
const StoreData = require('./models/StoreData');
require('dotenv').config();

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/manglamstore';

async function seedDatabase() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(MONGO_URI);
    console.log('Connected!');

    console.log('Loading mock data from catalogData.js...');
    // In Node.js, we can dynamically import ES modules from CommonJS
    const catalogData = await import('../src/data/catalogData.js');

    console.log('Clearing existing database collections...');
    await Product.deleteMany({});
    await Order.deleteMany({});
    await StoreData.deleteMany({});

    console.log('Seeding Products...');
    // Replace "id" with "_id" or just let Mongoose generate _ids
    const productsToInsert = catalogData.SAMPLE_PRODUCTS.map(p => {
      const { id, ...rest } = p;
      return rest; // Let mongo generate the new ID
    });
    await Product.insertMany(productsToInsert);
    console.log(`Successfully seeded ${productsToInsert.length} products.`);

    console.log('Seeding Store Config (Categories, Themes)...');
    
    // Config Data
    const configData = {
      themeColor: '#7a004b',
      shippingFee: 99,
      layout: { showHero: true, showNewArrivals: true, showTrending: true, showSearch: true },
      imgbbApiKey: '09749fecc270e01686fd7a19adf7092e'
    };
    await StoreData.create({ type: 'config', data: configData });

    // Seed Banners
    for (const banner of catalogData.INITIAL_BANNERS) {
      await StoreData.create({ type: 'banner', data: banner });
    }

    // Seed Categories
    for (const cat of catalogData.INITIAL_CATEGORIES) {
      await StoreData.create({ type: 'category', data: cat });
    }
    
    // Seed Collections
    for (const coll of catalogData.TRENDING_COLLECTIONS) {
      await StoreData.create({ type: 'collection', data: coll });
    }

    // Seed Offers
    for (const offer of catalogData.EVENTS_AND_OFFERS) {
      await StoreData.create({ type: 'offer', data: offer });
    }
    
    console.log('Successfully seeded all Store Data!');
    
    console.log('Done! Exiting...');
    process.exit(0);

  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
