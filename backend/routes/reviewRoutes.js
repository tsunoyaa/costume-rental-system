const express = require('express');
const Review = require('../models/Review');
const RentalOrder = require('../models/RentalOrder');
const { protect } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/costume/:costumeId', async (req, res) => {
  const reviews = await Review.find({ costume: req.params.costumeId })
    .populate('customer', 'fullName customerType')
    .sort({ createdAt: -1 });
  res.json(reviews);
});

router.get('/', async (req, res) => {
  const reviews = await Review.find()
    .populate('customer', 'fullName')
    .populate('costume', 'name')
    .sort({ createdAt: -1 });
  res.json(reviews);
});

router.post('/', protect, async (req, res) => {
  try {
    const { costumeId, orderId, rating, costumeComment, serviceComment } = req.body;
    const order = await RentalOrder.findOne({
      _id: orderId,
      customer: req.user._id,
      status: 'returned'
    });

    if (!order) {
      return res.status(400).json({ message: 'Bạn chỉ có thể đánh giá sau khi hoàn thành thuê và trả trang phục' });
    }

    const existing = await Review.findOne({ customer: req.user._id, costume: costumeId, order: orderId });
    if (existing) {
      return res.status(400).json({ message: 'Bạn đã đánh giá trang phục này cho đơn hàng này rồi' });
    }

    const review = await Review.create({
      customer: req.user._id,
      costume: costumeId,
      order: orderId,
      rating,
      costumeComment,
      serviceComment
    });
    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
