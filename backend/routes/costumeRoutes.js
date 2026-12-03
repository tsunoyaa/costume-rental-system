const express = require('express');
const path = require('path');
const multer = require('multer');
const Costume = require('../models/Costume');
const Category = require('../models/Category');
const RentalOrder = require('../models/RentalOrder');
const { protect, staffOnly } = require('../middleware/authMiddleware');
const router = express.Router();

// Cấu hình Multer lưu file ảnh vào thư mục backend/uploads
const storage = multer.diskStorage({
  destination(req, file, cb) {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename(req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|webp|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error('Chỉ chấp nhận tệp hình ảnh (jpg, jpeg, png, webp, gif)!'));
  }
};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter
});

const parseArrayField = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val;
  return val.split(',').map((item) => item.trim()).filter(Boolean);
};

router.get('/categories', async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json(categories);
});

router.post('/categories', protect, staffOnly, async (req, res) => {
  try {
    const cat = await Category.create(req.body);
    res.status(201).json(cat);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { keyword, category, minPrice, maxPrice } = req.query;
    const filter = {};
    if (keyword) filter.name = { $regex: keyword, $options: 'i' };
    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.rentalPrice = {};
      if (minPrice) filter.rentalPrice.$gte = Number(minPrice);
      if (maxPrice) filter.rentalPrice.$lte = Number(maxPrice);
    }

    const costumes = await Costume.find(filter).populate('category', 'name').sort({ createdAt: -1 });
    res.json(costumes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const costume = await Costume.findById(req.params.id).populate('category', 'name');
    if (!costume) return res.status(404).json({ message: 'Không tìm thấy trang phục' });

    const { startDate, endDate } = req.query;
    const activeOrders = await RentalOrder.find({
      'items.costume': costume._id,
      status: { $in: ['pending', 'confirmed', 'handed_over', 'renting'] }
    }).populate('customer', 'fullName phone');

    let bookedQuantity = 0;
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      activeOrders.forEach((order) => {
        if (new Date(order.startDate) <= end && new Date(order.endDate) >= start) {
          order.items.forEach((item) => {
            if (item.costume.toString() === costume._id.toString()) {
              bookedQuantity += item.quantity;
            }
          });
        }
      });
    }

    const schedule = activeOrders.map((o) => {
      const item = o.items.find((i) => i.costume.toString() === costume._id.toString());
      return {
        orderId: o._id,
        customerName: o.customer?.fullName,
        startDate: o.startDate,
        endDate: o.endDate,
        quantity: item ? item.quantity : 0,
        size: item?.size,
        color: item?.color,
        status: o.status
      };
    });

    res.json({
      costume,
      availableQuantity: Math.max(0, costume.totalQuantity - bookedQuantity),
      schedule
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Thêm trang phục hỗ trợ tải file ảnh trực tiếp từ máy tính
router.post('/', protect, staffOnly, upload.single('image'), async (req, res) => {
  try {
    let images = [];
    if (req.file) {
      const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
      images = [imageUrl];
    } else if (req.body.image) {
      images = [req.body.image];
    } else {
      images = ['https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600'];
    }

    const costume = await Costume.create({
      name: req.body.name,
      category: req.body.category,
      images,
      description: req.body.description,
      rentalPrice: Number(req.body.rentalPrice),
      depositPrice: Number(req.body.depositPrice),
      sizes: parseArrayField(req.body.sizes),
      colors: parseArrayField(req.body.colors),
      totalQuantity: Number(req.body.totalQuantity)
    });
    res.status(201).json(costume);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Cập nhật trang phục (tùy chọn upload ảnh mới)
router.put('/:id', protect, staffOnly, upload.single('image'), async (req, res) => {
  try {
    const updateData = { ...req.body };
    if (req.body.rentalPrice) updateData.rentalPrice = Number(req.body.rentalPrice);
    if (req.body.depositPrice) updateData.depositPrice = Number(req.body.depositPrice);
    if (req.body.totalQuantity !== undefined) updateData.totalQuantity = Number(req.body.totalQuantity);
    if (req.body.sizes) updateData.sizes = parseArrayField(req.body.sizes);
    if (req.body.colors) updateData.colors = parseArrayField(req.body.colors);

    if (req.file) {
      const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
      updateData.images = [imageUrl];
    }

    const costume = await Costume.findByIdAndUpdate(req.params.id, updateData, { new: true });
    res.json(costume);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

router.delete('/:id', protect, staffOnly, async (req, res) => {
  try {
    await Costume.findByIdAndDelete(req.params.id);
    res.json({ message: 'Đã xóa trang phục' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;