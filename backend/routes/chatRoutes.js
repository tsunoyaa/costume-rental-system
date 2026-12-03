const express = require('express');
const Message = require('../models/Message');
const User = require('../models/User');
const { protect, staffOnly } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/:roomId', protect, async (req, res) => {
  const messages = await Message.find({ roomId: req.params.roomId }).sort({ createdAt: 1 });
  res.json(messages);
});

router.get('/staff/conversations', protect, staffOnly, async (req, res) => {
  const customers = await User.find({ role: 'customer' }).select('fullName email phone customerType');
  res.json(customers);
});

module.exports = router;
