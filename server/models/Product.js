const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
  title: { type: String, required: true },
  department: { type: String, required: true },
  wearType: { type: String, required: true },
  subCategory: { type: String, required: true },
  season: { type: String, default: 'all' },
  price: { type: Number, required: true }, // price ID equivalent
  originalPrice: { type: Number },
  discount: { type: String },
  rating: { type: String, default: "0" },
  reviews: { type: Number, default: 0 },
  image: { type: String },
  gallery: [{ type: String }],
  colors: [{ type: String }], // color IDs
  sizes: [{ type: String }],  // size IDs
  stock: { type: Number, default: 0 },
  description: { type: String }
}, {
  timestamps: true
});

module.exports = mongoose.model('Product', productSchema);
