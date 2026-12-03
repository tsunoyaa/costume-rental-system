require('dotenv').config();
const connectDB = require('./config/db');
const User = require('./models/User');
const Category = require('./models/Category');
const Costume = require('./models/Costume');

const seedData = async () => {
  await connectDB();
  await User.deleteMany();
  await Category.deleteMany();
  await Costume.deleteMany();

  await User.create([
    {
      fullName: 'Quản Lý Cửa Hàng',
      email: 'admin@store.com',
      password: '123456',
      phone: '0901234567',
      address: 'Hà Nội',
      role: 'staff'
    },
    {
      fullName: 'Nguyễn Văn An (CLB Văn Nghệ)',
      email: 'khach@gmail.com',
      password: '123456',
      phone: '0987654321',
      address: 'Cầu Giấy, Hà Nội',
      customerType: 'Câu lạc bộ',
      role: 'customer'
    }
  ]);

  const categories = await Category.insertMany([
    { name: 'Trang phục Truyền thống', description: 'Áo dài, cổ phục Việt Nam, áo tứ thân' },
    { name: 'Trang phục Biểu diễn & Múa', description: 'Đồ múa dân gian, múa đương đại, nhảy hiện đại' },
    { name: 'Vest & Dạ hội', description: 'Vest nam lịch lãm, váy dạ hội sự kiện' },
    { name: 'Cosplay & Hóa trang', description: 'Trang phục nhân vật hoạt hình, lễ hội Halloween' }
  ]);

  await Costume.insertMany([
    {
      name: 'Áo Dài Cách Tân Gấm Đỏ Hoàng Gia',
      category: categories[0]._id,
      images: ['https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600'],
      description: 'Chất liệu gấm thượng hạng thêu họa tiết rồng phượng, phù hợp biểu diễn lễ hội, chụp kỷ yếu, sự kiện văn hóa.',
      rentalPrice: 150000,
      depositPrice: 300000,
      sizes: ['S', 'M', 'L', 'XL'],
      colors: ['Đỏ', 'Vàng đồng'],
      totalQuantity: 15
    },
    {
      name: 'Bộ Vest Nam Hàn Quốc Cao Cấp',
      category: categories[2]._id,
      images: ['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=600'],
      description: 'Form slim-fit tôn dáng, kèm quần âu và nơ/cà vạt đồng bộ cho hội nghị, MC, tiệc cưới.',
      rentalPrice: 250000,
      depositPrice: 500000,
      sizes: ['M', 'L', 'XL', 'XXL'],
      colors: ['Đen', 'Xanh Navy', 'Xám'],
      totalQuantity: 10
    },
    {
      name: 'Váy Múa Sen Cách Điệu Đội Nhóm',
      category: categories[1]._id,
      images: ['https://images.unsplash.com/photo-1518834107812-67b0b7c58434?w=600'],
      description: 'Váy voan nhiều tầng chuyển sắc hồng trắng mềm mại, thiết kế chuyên dụng cho tiết mục múa tập thể.',
      rentalPrice: 120000,
      depositPrice: 200000,
      sizes: ['S', 'M', 'L'],
      colors: ['Hồng phấn', 'Trắng'],
      totalQuantity: 25
    },
    {
      name: 'Váy Dạ Hội Đính Đá Lấp Lánh',
      category: categories[2]._id,
      images: ['https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600'],
      description: 'Đầm dạ hội đuôi cá sang trọng, phù hợp dẫn chương trình, dự tiệc gala.',
      rentalPrice: 350000,
      depositPrice: 800000,
      sizes: ['S', 'M', 'L'],
      colors: ['Bạc', 'Vàng champagne'],
      totalQuantity: 6
    }
  ]);

  console.log('Đã khởi tạo dữ liệu mẫu thành công!');
  console.log('Tài khoản Nhân viên: admin@store.com / 123456');
  console.log('Tài khoản Khách hàng: khach@gmail.com / 123456');
  process.exit();
};

seedData();
