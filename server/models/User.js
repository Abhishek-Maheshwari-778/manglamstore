const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  firebaseUid: { type: String, required: true, unique: true }, // The ID from Firebase Auth
  email: { type: String, required: true },
  phone: { type: String },
  name: { type: String },
  role: { type: String, default: 'customer' }, // admin, employee, customer
  address: { type: String },
  orders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Order' }] // Customer History
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);
