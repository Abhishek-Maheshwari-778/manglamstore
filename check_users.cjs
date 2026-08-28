const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./server/models/User');

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/manglamstore').then(async () => {
  const users = await User.find({});
  console.log("Users:", users.map(u => ({ email: u.email, role: u.role, uid: u.firebaseUid })));
  process.exit(0);
});
