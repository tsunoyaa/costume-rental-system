const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  costume: { type: mongoose.Schema.Types.ObjectId, ref: 'Costume', required: true },
  costumeName: { type: String, required: true },
  size: { type: String, required: true },
  color: { type: String, required: true },
  quantity: { type: Number, required: true, min: 1 },
  rentalPrice: { type: Number, required: true },
  depositPrice: { type: Number, required: true }
});

const rentalOrderSchema = new mongoose.Schema({
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [orderItemSchema],
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  rentalDays: { type: Number, required: true, min: 1 },
  totalRentalFee: { type: Number, required: true },
  totalDeposit: { type: Number, required: true },
  note: { type: String, default: '' },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'handed_over', 'renting', 'returned', 'cancelled'],
    default: 'pending'
  },
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'deposit_paid', 'settled'],
    default: 'unpaid'
  },
  returnInspection: {
    checkedAt: { type: Date },
    hasDamage: { type: Boolean, default: false },
    damageNote: { type: String, default: '' },
    penaltyFee: { type: Number, default: 0 },
    refundDeposit: { type: Number, default: 0 }
  }
}, { timestamps: true });

module.exports = mongoose.model('RentalOrder', rentalOrderSchema);
