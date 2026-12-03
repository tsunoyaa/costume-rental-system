const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  costume: { type: mongoose.Schema.Types.ObjectId, ref: 'Costume', required: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'RentalOrder', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  costumeComment: { type: String, required: true },
  serviceComment: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Review', reviewSchema);
