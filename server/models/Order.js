const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderId: { type: String, unique: true, required: true }, // Custom order ID format
  customerRef: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  customerName: { type: String },
  phone: { type: String },
  address: { type: String },
  items: [{
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
    title: { type: String },
    qty: { type: Number, default: 1 },
    selectedSize: { type: String },
    selectedColor: { type: String },
    price: { type: Number }
  }],
  totalAmount: { type: Number, required: true },
  status: { type: String, default: 'Processing' }, // Processing, Shipped, Delivered
  date: { type: Date, default: Date.now }
}, {
  timestamps: true
});

module.exports = mongoose.model('Order', orderSchema);
