import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/ecommerce';

const categories = [
  { name: 'Điện tử', slug: 'dien-tu', description: 'Thiết bị điện tử, smartphone, laptop...' },
  { name: 'Thời trang', slug: 'thoi-trang', description: 'Quần áo, giày dép, phụ kiện...' },
  { name: 'Gia dụng', slug: 'gia-dung', description: 'Đồ dùng gia đình, nội thất...' },
  { name: 'Sách', slug: 'sach', description: 'Sách giáo dục, tiểu thuyết, kỹ năng...' },
  { name: 'Thể thao', slug: 'the-thao', description: 'Dụng cụ thể dục, thể thao ngoài trời...' },
];

const seedDB = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([User.deleteMany(), Category.deleteMany(), Product.deleteMany()]);
    console.log('Cleared existing data');

    // Seed admin user
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin',
    });
    const regular = await User.create({
      name: 'Nguyễn Văn A',
      email: 'user@example.com',
      password: 'user123',
      role: 'user',
    });
    console.log('Created users:', admin.email, regular.email);

    // Seed categories
    const createdCats = await Category.insertMany(categories);
    console.log(`Created ${createdCats.length} categories`);
    const [electronics, fashion, home, books, sports] = createdCats;

    // Seed products
    const products = [
      {
        name: 'iPhone 15 Pro Max 256GB',
        description: 'Điện thoại Apple iPhone 15 Pro Max chip A17 Pro, camera 48MP, màn hình 6.7 inch Super Retina XDR.',
        price: 29990000,
        stock: 50,
        category: electronics._id,
        images: ['https://example.com/iphone15.jpg'],
      },
      {
        name: 'MacBook Air M2 13 inch',
        description: 'Laptop Apple MacBook Air chip M2, RAM 8GB, SSD 256GB, màn hình Liquid Retina 13.6 inch.',
        price: 27990000,
        stock: 30,
        category: electronics._id,
        images: ['https://example.com/macbook.jpg'],
      },
      {
        name: 'Samsung Galaxy S24 Ultra',
        description: 'Điện thoại Samsung Galaxy S24 Ultra, RAM 12GB, bộ nhớ 256GB, camera 200MP.',
        price: 33990000,
        stock: 40,
        category: electronics._id,
        images: ['https://example.com/s24ultra.jpg'],
      },
      {
        name: 'Áo polo nam cao cấp',
        description: 'Áo polo nam chất liệu cotton 100%, thiết kế thanh lịch, phù hợp đi làm và dạo phố.',
        price: 450000,
        stock: 200,
        category: fashion._id,
        images: ['https://example.com/polo.jpg'],
      },
      {
        name: 'Giày Nike Air Max 270',
        description: 'Giày thể thao Nike Air Max 270, đế khí lớn, thoải mái cho mọi hoạt động.',
        price: 3200000,
        stock: 80,
        category: fashion._id,
        images: ['https://example.com/nike270.jpg'],
      },
      {
        name: 'Nồi cơm điện Cuckoo 1.8L',
        description: 'Nồi cơm điện Cuckoo dung tích 1.8L, nấu cơm ngon, giữ nhiệt tốt, phù hợp gia đình 4-6 người.',
        price: 1890000,
        stock: 60,
        category: home._id,
        images: ['https://example.com/cuckoo.jpg'],
      },
      {
        name: 'Máy lọc không khí Xiaomi Mi Air Purifier 4',
        description: 'Máy lọc không khí Xiaomi Mi 4, lọc bụi PM2.5, diện tích 48m², kết nối Wi-Fi.',
        price: 3490000,
        stock: 35,
        category: home._id,
        images: ['https://example.com/xiaomi-air.jpg'],
      },
      {
        name: 'Đắc Nhân Tâm',
        description: 'Cuốn sách kinh điển về kỹ năng giao tiếp và xây dựng mối quan hệ của Dale Carnegie.',
        price: 79000,
        stock: 500,
        category: books._id,
        images: ['https://example.com/dac-nhan-tam.jpg'],
      },
      {
        name: 'Tư Duy Nhanh và Chậm',
        description: 'Nghiên cứu đột phá về tư duy con người của Daniel Kahneman, Nobel kinh tế học.',
        price: 159000,
        stock: 300,
        category: books._id,
        images: ['https://example.com/tu-duy.jpg'],
      },
      {
        name: 'Xe đạp thể thao Giant ATX 810',
        description: 'Xe đạp địa hình Giant ATX 810, khung nhôm, 21 tốc độ, phù hợp leo núi và đường phố.',
        price: 7500000,
        stock: 15,
        category: sports._id,
        images: ['https://example.com/giant-atx.jpg'],
      },
      {
        name: 'Tạ tay cao su 5kg (cặp)',
        description: 'Tạ tay bọc cao su 5kg, không gây tiếng ồn, bảo vệ sàn nhà, phù hợp tập gym tại nhà.',
        price: 350000,
        stock: 150,
        category: sports._id,
        images: ['https://example.com/dumbbell.jpg'],
      },
      {
        name: 'Tai nghe Sony WH-1000XM5',
        description: 'Tai nghe chống ồn Sony WH-1000XM5, pin 30 giờ, kết nối Bluetooth 5.2, âm thanh Hi-Res.',
        price: 8490000,
        stock: 25,
        category: electronics._id,
        images: ['https://example.com/sony-wh.jpg'],
      },
    ];

    const createdProducts = await Product.insertMany(products);
    console.log(`Created ${createdProducts.length} products`);

    console.log('\nSeed completed successfully!');
    console.log('──────────────────────────────────');
    console.log('Admin login: admin@example.com / admin123');
    console.log('User login:  user@example.com  / user123');
    console.log('──────────────────────────────────');
  } catch (error) {
    console.error('Seed error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

seedDB();
