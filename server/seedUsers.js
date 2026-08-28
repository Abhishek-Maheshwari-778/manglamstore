require('dotenv').config();
const mongoose = require('mongoose');
const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');
const User = require('./models/User');

const seedUsers = async () => {
  try {
    // 1. Initialize Firebase Admin
    const serviceAccount = require('./serviceAccountKey.js');
    initializeApp({ credential: cert(serviceAccount) });
    console.log("Firebase Admin Initialized");

    // 2. Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/manglamstore');
    console.log('Connected to MongoDB');

    const testAccounts = [
      { email: 'admin@manglamstore.com', password: 'Password123!', role: 'admin', name: 'Admin Test' },
      { email: 'employee@manglamstore.com', password: 'Password123!', role: 'employee', name: 'Employee Test' },
      { email: 'customer@manglamstore.com', password: 'Password123!', role: 'customer', name: 'Customer Test' }
    ];

    for (const account of testAccounts) {
      let userRecord;
      try {
        // Create in Firebase Auth
        userRecord = await getAuth().createUser({
          email: account.email,
          password: account.password,
          displayName: account.name,
          emailVerified: true
        });
        console.log(`Created Firebase user: ${account.email}`);
      } catch (err) {
        if (err.code === 'auth/email-already-exists') {
          console.log(`Firebase user ${account.email} already exists. Fetching...`);
          userRecord = await getAuth().getUserByEmail(account.email);
        } else {
          throw err;
        }
      }

      // Create in MongoDB
      const dbUser = await User.findOne({ email: account.email });
      if (!dbUser) {
        await User.create({
          firebaseUid: userRecord.uid,
          email: account.email,
          displayName: account.name,
          role: account.role
        });
        console.log(`Created MongoDB user: ${account.email}`);
      } else {
        // Ensure role is correct
        if (dbUser.role !== account.role) {
           dbUser.role = account.role;
           await dbUser.save();
        }
        console.log(`MongoDB user ${account.email} already exists.`);
      }
    }

    console.log("✅ Seed Users Complete!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding users:", error);
    process.exit(1);
  }
};

seedUsers();
