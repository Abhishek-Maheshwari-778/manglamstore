const mongoose = require('mongoose');

const storeDataSchema = new mongoose.Schema({
  type: { type: String, required: true }, // 'banner', 'collection', 'category', 'complaint', 'offer', 'shopCategory'
  data: { type: mongoose.Schema.Types.Mixed, required: true }
}, {
  timestamps: true
});

module.exports = mongoose.model('StoreData', storeDataSchema);
