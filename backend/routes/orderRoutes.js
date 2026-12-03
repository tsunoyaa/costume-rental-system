const express = require('express');
const RentalOrder = require('../models/RentalOrder');
const Costume = require('../models/Costume');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { protect, staffOnly } = require('../middleware/authMiddleware');
const router = express.Router();

const STATUS_LABELS = {
  pending: 'Chờ xác nhận',
  confirmed: 'Đã xác nhận',
  handed_over: 'Đã bàn giao & Đặt cọc',
  renting: 'Đang cho thuê',
  returned: 'Đã trả & Hoàn tất',
  cancelled: 'Đã hủy'
};

router.post('/', protect, async (req, res) => {
  try {
    const { items, startDate, endDate, note } = req.body;
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const rentalDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1);

    let totalRentalFee = 0;
    let totalDeposit = 0;

    for (const item of items) {
      const costume = await Costume.findById(item.costume);
      if (!costume) return res.status(404).json({ message: `Không tìm thấy ${item.costumeName}` });

      const overlappingOrders = await RentalOrder.find({
        'items.costume': costume._id,
        status: { $in: ['pending', 'confirmed', 'handed_over', 'renting'] },
        startDate: { $lte: end },
        endDate: { $gte: start }
      });

      let booked = 0;
      overlappingOrders.forEach((o) => {
        o.items.forEach((i) => {
          if (i.costume.toString() === costume._id.toString()) booked += i.quantity;
        });
      });

      if (costume.totalQuantity - booked < item.quantity) {
        return res.status(400).json({
          message: `Trang phục "${costume.name}" chỉ còn ${costume.totalQuantity - booked} bộ trong khoảng thời gian này`
        });
      }

      totalRentalFee += item.rentalPrice * item.quantity * rentalDays;
      totalDeposit += item.depositPrice * item.quantity;
    }

    const order = await RentalOrder.create({
      customer: req.user._id,
      items,
      startDate: start,
      endDate: end,
      rentalDays,
      totalRentalFee,
      totalDeposit,
      note
    });

    const io = req.app.get('io');
    const staffs = await User.find({ role: 'staff' });
    for (const st of staffs) {
      const notif = await Notification.create({
        recipient: st._id,
        title: 'Đơn thuê mới',
        message: `Khách hàng ${req.user.fullName} vừa đặt đơn #${order._id.toString().slice(-6)}`,
        type: 'order'
      });
      io.to(`user_${st._id}`).emit('new_notification', notif);
    }

    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/my-orders', protect, async (req, res) => {
  const orders = await RentalOrder.find({ customer: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

router.put('/:id/cancel', protect, async (req, res) => {
  try {
    const order = await RentalOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn' });
    if (order.customer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Không có quyền hủy đơn này' });
    }
    if (order.status !== 'pending') {
      return res.status(400).json({ message: 'Chỉ có thể hủy đơn khi cửa hàng chưa xác nhận' });
    }

    order.status = 'cancelled';
    await order.save();
    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/', protect, staffOnly, async (req, res) => {
  const orders = await RentalOrder.find()
    .populate('customer', 'fullName email phone customerType')
    .sort({ createdAt: -1 });
  res.json(orders);
});

router.put('/:id/status', protect, staffOnly, async (req, res) => {
  try {
    const { status, hasDamage, damageNote, penaltyFee } = req.body;
    const order = await RentalOrder.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Không tìm thấy đơn' });

    order.status = status;
    if (status === 'handed_over') {
      order.paymentStatus = 'deposit_paid';
    }

    if (status === 'returned') {
      const penalty = hasDamage ? Number(penaltyFee || 0) : 0;
      const refund = Math.max(0, order.totalDeposit - penalty);
      order.paymentStatus = 'settled';
      order.returnInspection = {
        checkedAt: new Date(),
        hasDamage: Boolean(hasDamage),
        damageNote: hasDamage ? damageNote : 'Trang phục nguyên vẹn, không lỗi',
        penaltyFee: penalty,
        refundDeposit: refund
      };
    }

    await order.save();

    const io = req.app.get('io');
    const notif = await Notification.create({
      recipient: order.customer,
      title: 'Cập nhật trạng thái đơn thuê',
      message: `Đơn #${order._id.toString().slice(-6)} đã chuyển sang: ${STATUS_LABELS[status]}`,
      type: status === 'returned' ? 'payment' : 'order'
    });
    io.to(`user_${order.customer}`).emit('new_notification', notif);

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
