const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const User = require('../models/User');
const Product = require('../models/Product');

const users = [
  { name: 'Admin User', email: 'admin@campusbazaar.ai', password: 'Admin@1234', role: 'admin', college: 'CampusBazaar HQ', isVerified: true, isSellerVerified: true },
  { name: 'Rahul Sharma', email: 'rahul@iitd.ac.in', password: 'Test@1234', college: 'IIT Delhi', department: 'Computer Science', year: '3rd', isVerified: true, isSellerVerified: true, bio: 'CS student passionate about tech and gadgets.' },
  { name: 'Priya Patel', email: 'priya@bits.ac.in', password: 'Test@1234', college: 'BITS Pilani', department: 'Electronics', year: '2nd', isVerified: true, bio: 'Love reading and sharing books with juniors.' },
  { name: 'Arjun Mehta', email: 'arjun@nit.ac.in', password: 'Test@1234', college: 'NIT Trichy', department: 'Mechanical', year: '4th', isVerified: true, isSellerVerified: true },
  { name: 'Anjali Singh', email: 'anjali@vit.ac.in', password: 'Test@1234', college: 'VIT Vellore', department: 'Civil', year: '1st', isVerified: true },
];

const getProducts = (sellerIds) => [
  { title: 'MTG Fingertips Biology NEET 2024 — Like New', description: 'MTG Fingertips Biology for NEET 2024. Used for only 2 months. All pages intact, minimal highlighting. Perfect for NEET aspirants in their final prep phase. Includes free bookmark set.', price: 350, originalPrice: 650, category: 'Books', condition: 'Like New', listingType: 'sell', seller: sellerIds[1], images: [{ url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=400&h=300&fit=crop' }], tags: ['NEET', 'biology', 'MTG', 'medical'], college: 'IIT Delhi', isFeatured: true, views: 234 },
  { title: 'Dell XPS 13 Laptop (i7, 16GB RAM) — Excellent Condition', description: 'Dell XPS 13 9310 with Intel i7-1165G7, 16GB RAM, 512GB SSD. Used for 1.5 years, battery health 88%. Comes with original charger and box. No scratches. Perfect for developers and designers.', price: 55000, originalPrice: 90000, category: 'Laptops', condition: 'Good', listingType: 'sell', seller: sellerIds[2], images: [{ url: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400&h=300&fit=crop' }], tags: ['dell', 'XPS', 'laptop', 'i7', 'developer'], college: 'BITS Pilani', isFeatured: true, views: 567 },
  { title: 'OnePlus 11 5G — 128GB Starry Black', description: 'OnePlus 11 5G, purchased 8 months ago. Excellent condition, no cracks or scratches. Comes with box, charger, and original case. Battery health 94%. Fast charging works perfectly.', price: 38000, originalPrice: 56999, category: 'Mobiles', condition: 'Good', listingType: 'sell', seller: sellerIds[3], images: [{ url: 'https://images.unsplash.com/photo-1598327105854-c8674faddf79?w=400&h=300&fit=crop' }], tags: ['oneplus', '5G', 'android', 'mobile'], college: 'NIT Trichy', isFeatured: true, views: 389 },
  { title: 'Hero Lectro C4i Electric Cycle — Barely Used', description: 'Hero Lectro C4i electric cycle, bought 6 months ago. Used only 50km total. Battery fully functional, range 25km per charge. Perfect for campus commuting. Comes with charger and lock.', price: 18000, originalPrice: 28000, category: 'Cycles', condition: 'Like New', listingType: 'sell', seller: sellerIds[1], images: [{ url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop' }], tags: ['electric cycle', 'hero', 'campus', 'commute'], college: 'IIT Delhi', views: 201 },
  { title: 'Complete JEE Advanced Notes (PCM) — Handwritten', description: 'Complete JEE Advanced handwritten notes covering Physics, Chemistry, and Mathematics. 3 years of effort condensed into 800+ pages. Topic-wise organized, includes all PYQs and shortcuts.', price: 800, originalPrice: 0, category: 'Notes', condition: 'Good', listingType: 'sell', seller: sellerIds[2], images: [{ url: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=400&h=300&fit=crop' }], tags: ['JEE', 'notes', 'PCM', 'handwritten', 'advanced'], college: 'BITS Pilani', isFeatured: true, views: 445 },
  { title: 'Sony WH-1000XM4 Headphones — ANC Wireless', description: 'Sony WH-1000XM4 noise-cancelling headphones. Bought 1 year ago. Works flawlessly, all features intact. Comes with carrying case, cable, and box. Perfect for study sessions.', price: 14000, originalPrice: 26990, category: 'Electronics', condition: 'Good', listingType: 'sell', seller: sellerIds[3], images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=300&fit=crop' }], tags: ['sony', 'headphones', 'ANC', 'wireless', 'music'], college: 'NIT Trichy', views: 312 },
  { title: 'Single Bed Mattress (5×3 ft) — 4 inches thick', description: 'Good quality foam mattress, 5×3 feet, 4 inches thick. Used for 1 semester. Clean and hygienic, no stains. Ideal for hostel room. Will help load to nearest hostel.', price: 1200, originalPrice: 2500, category: 'Hostel Essentials', condition: 'Good', listingType: 'sell', seller: sellerIds[4], images: [{ url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=300&fit=crop' }], tags: ['mattress', 'hostel', 'bed', 'single'], college: 'VIT Vellore', views: 156 },
  { title: 'Badminton Racket Set (2 rackets + shuttles)', description: 'Yonex Nanoray 2 Advance badminton racket set. Includes 2 rackets, 6 shuttlecocks, and carry bag. Used for 6 months, still in great condition. Perfect for campus sports.', price: 1500, originalPrice: 3200, category: 'Sports Equipment', condition: 'Good', listingType: 'sell', seller: sellerIds[1], images: [{ url: 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?w=400&h=300&fit=crop' }], tags: ['badminton', 'yonex', 'sports', 'racket'], college: 'IIT Delhi', views: 98 },
  { title: 'Casio FX-991EX Scientific Calculator — Brand New', description: 'Casio FX-991EX ClassWiz scientific calculator. Brand new, sealed pack. Perfect for engineering and science students. Allowed in all major entrance exams.', price: 1100, originalPrice: 1500, category: 'Stationery', condition: 'New', listingType: 'sell', seller: sellerIds[2], images: [{ url: 'https://images.unsplash.com/photo-1611532736597-de2d4265fba3?w=400&h=300&fit=crop' }], tags: ['casio', 'calculator', 'scientific', 'engineering'], college: 'BITS Pilani', views: 187, isFeatured: true },
  { title: 'Study Table with Chair — Wooden (Rent)', description: 'Sturdy wooden study table (4×2 ft) with cushioned chair. Available for semester rent. Perfect for hostel rooms. Includes a small bookshelf attached.', price: 300, originalPrice: 0, category: 'Furniture', condition: 'Good', listingType: 'rent', rentDuration: 'Per month', seller: sellerIds[3], images: [{ url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=400&h=300&fit=crop' }], tags: ['table', 'chair', 'hostel', 'study', 'rent'], college: 'NIT Trichy', views: 143 },
  { title: 'HC Verma Concepts of Physics Vol 1 & 2 — Free', description: 'Donating HC Verma Concepts of Physics both volumes. Minor wear on cover but all content perfect. Pass it forward to a junior who needs it!', price: 0, originalPrice: 600, category: 'Books', condition: 'Fair', listingType: 'donate', seller: sellerIds[4], images: [{ url: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=400&h=300&fit=crop' }], tags: ['HCV', 'physics', 'donate', 'JEE', 'free'], college: 'VIT Vellore', views: 234 },
  { title: 'MacBook Air M2 (2023) — 8GB/256GB', description: 'MacBook Air M2 chip, 8GB RAM, 256GB SSD, Midnight color. Only 4 months old, battery cycle count 48. Comes with MagSafe charger and original box. Minor smudge on bottom that buffed out.', price: 78000, originalPrice: 114900, category: 'Laptops', condition: 'Like New', listingType: 'sell', seller: sellerIds[1], images: [{ url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&h=300&fit=crop' }], tags: ['macbook', 'apple', 'M2', 'laptop', 'macos'], college: 'IIT Delhi', isFeatured: true, views: 892 },
];

async function seedDB() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create users
    const createdUsers = await User.create(users);
    console.log(`👥 Created ${createdUsers.length} users`);

    // Create admin user note
    console.log('\n🔑 Admin credentials:');
    console.log('   Email:    admin@campusbazaar.ai');
    console.log('   Password: Admin@1234');
    console.log('\n👤 Test user credentials:');
    console.log('   Email:    rahul@iitd.ac.in');
    console.log('   Password: Test@1234\n');

    // Create products
    const sellerIds = createdUsers.map(u => u._id);
    const productData = getProducts(sellerIds);
    const createdProducts = await Product.create(productData);
    console.log(`📦 Created ${createdProducts.length} products`);

    console.log('\n✅ Database seeded successfully!');
    console.log('🚀 You can now start the server and explore CampusBazaar AI\n');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seeding error:', err.message);
    process.exit(1);
  }
}

seedDB();
