const mongoose = require('mongoose');

const costumeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  images: [{ type: String }],
  description: { type: String, required: true },
  rentalPrice: { type: Number, required: true },
  depositPrice: { type: Number, required: true },
  sizes: [{ type: String }],
  colors: [{ type: String }],
  totalQuantity: { type: Number, required: true, min: 0 }
}, { timestamps: true });

module.exports = mongoose.model('Costume', costumeSchema);
