const express = require('express');
const RentalOrder = require('../models/RentalOrder');
const Costume = require('../models/Costume');
const User = require('../models/User');
const { protect, staffOnly } = require('../middleware/authMiddleware');
const router = express.Router();

router.get('/dashboard', protect, staffOnly, async (req, res) => {
  try {
    const totalOrders = await RentalOrder.countDocuments();
    const totalCustomers = await User.countDocuments({ role: 'customer' });
    const totalCostumes = await Costume.countDocuments();

    const validOrders = await RentalOrder.find({
      status: { $in: ['confirmed', 'handed_over', 'renting', 'returned'] }
    });

    const totalRevenue = validOrders.reduce((sum, o) => {
      const penalty = o.returnInspection?.penaltyFee || 0;
      return sum + o.totalRentalFee + penalty;
    }, 0);

    const rentingOrders = await RentalOrder.find({
      status: { $in: ['handed_over', 'renting'] }
    });
    const currentlyRentedCount = rentingOrders.reduce(
      (sum, o) => sum + o.items.reduce((s, i) => s + i.quantity, 0),
      0
    );

    const costumeCountMap = {};
    validOrders.forEach((o) => {
      o.items.forEach((item) => {
        if (!costumeCountMap[item.costumeName]) {
          costumeCountMap[item.costumeName] = { name: item.costumeName, rentedCount: 0, revenue: 0 };
        }
        costumeCountMap[item.costumeName].rentedCount += item.quantity;
        costumeCountMap[item.costumeName].revenue += item.rentalPrice * item.quantity * o.rentalDays;
      });
    });

    const topCostumes = Object.values(costumeCountMap)
      .sort((a, b) => b.rentedCount - a.rentedCount)
      .slice(0, 5);

    res.json({
      totalOrders,
      totalCustomers,
      totalCostumes,
      totalRevenue,
      currentlyRentedCount,
      topCostumes
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/customers', protect, staffOnly, async (req, res) => {
  const customers = await User.find({ role: 'customer' }).select('-password').sort({ createdAt: -1 });
  res.json(customers);
});

module.exports = router;
