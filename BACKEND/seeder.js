/**
 * Database Seeder
 * Seeds the database with sample data for testing
 * Usage: node seeder.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');
const logger = require('./utils/logger');

// Sample data
const users = [
  {
    name: 'Admin User',
    email: 'admin@ecommerce.com',
    password: 'admin123',
    role: 'admin',
  },
  {
    name: 'John Doe',
    email: 'john@example.com',
    password: 'user123',
    role: 'user',
  },
  {
    name: 'Jane Smith',
    email: 'jane@example.com',
    password: 'user123',
    role: 'user',
  },
];

const products = [
  {
    name: 'Apple iPhone 15 Pro',
    slug: 'apple-iphone-15-pro',
    description: 'The latest iPhone with A17 Pro chip, titanium design, and advanced camera system.',
    price: 82917,
    originalPrice: 91217,
    discount: 9,
    category: 'Electronics',
    subcategory: 'Smartphones',
    brand: 'Apple',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&h=500&fit=crop&auto=format',
        alt: 'iPhone 15 Pro',
      },
      {
        url: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&h=500&fit=crop&crop=entropy&auto=format',
        alt: 'iPhone 15 Pro Back',
      },
    ],
    stock: 50,
    features: [
      'A17 Pro chip',
      'Titanium design',
      'Pro camera system',
      '5G connectivity',
    ],
    tags: ['smartphone', 'apple', 'ios', '5g'],
    isFeatured: true,
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    slug: 'samsung-galaxy-s24-ultra',
    description: 'Flagship Android smartphone with S Pen, exceptional camera, and powerful performance.',
    price: 99517,
    category: 'Electronics',
    subcategory: 'Smartphones',
    brand: 'Samsung',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=500&h=500&fit=crop&auto=format',
        alt: 'Galaxy S24 Ultra',
      },
    ],
    stock: 40,
    features: [
      'S Pen included',
      '200MP camera',
      'Snapdragon 8 Gen 3',
      '5G connectivity',
    ],
    tags: ['smartphone', 'samsung', 'android', '5g'],
    isFeatured: true,
  },
  {
    name: 'Sony WH-1000XM5',
    slug: 'sony-wh-1000xm5',
    description: 'Industry-leading noise canceling headphones with exceptional sound quality.',
    price: 33117,
    category: 'Electronics',
    subcategory: 'Audio',
    brand: 'Sony',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=500&h=500&fit=crop&auto=format',
        alt: 'Sony WH-1000XM5',
      },
    ],
    stock: 100,
    features: [
      'Industry-leading ANC',
      '30-hour battery',
      'LDAC audio',
      'Comfortable design',
    ],
    tags: ['headphones', 'wireless', 'noise-canceling', 'audio'],
    isFeatured: true,
  },
  {
    name: 'MacBook Air M3',
    slug: 'macbook-air-m3',
    description: 'Incredibly thin and light laptop powered by the M3 chip.',
    price: 107817,
    category: 'Electronics',
    subcategory: 'Laptops',
    brand: 'Apple',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&h=500&fit=crop&auto=format',
        alt: 'MacBook Air M3',
      },
    ],
    stock: 30,
    features: [
      'M3 chip',
      '13.6-inch display',
      '18-hour battery',
      'Fanless design',
    ],
    tags: ['laptop', 'apple', 'macbook', 'ultrabook'],
    isFeatured: true,
  },
  {
    name: 'Nike Air Max 270',
    slug: 'nike-air-max-270',
    description: 'Modern lifestyle sneakers with visible Max Air cushioning.',
    price: 12450,
    category: 'Fashion',
    subcategory: 'Shoes',
    brand: 'Nike',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&h=500&fit=crop&auto=format',
        alt: 'Nike Air Max 270',
      },
    ],
    stock: 200,
    features: [
      'Max Air cushioning',
      'Breathable mesh',
      'Durable rubber outsole',
      'Iconic design',
    ],
    tags: ['shoes', 'sneakers', 'nike', 'casual'],
  },
  {
    name: 'Instant Pot Duo',
    slug: 'instant-pot-duo',
    description: '7-in-1 multi-cooker: pressure cooker, slow cooker, rice cooker, and more.',
    price: 7387,
    category: 'Home & Living',
    subcategory: 'Kitchen',
    brand: 'Instant Pot',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1585515320310-259814833e62?w=500&h=500&fit=crop&auto=format',
        alt: 'Instant Pot Duo',
      },
    ],
    stock: 80,
    features: [
      '7-in-1 functionality',
      '6-quart capacity',
      '14 smart programs',
      'Stainless steel',
    ],
    tags: ['kitchen', 'appliance', 'cooking', 'pressure-cooker'],
  },
  {
    name: 'Dell XPS 13',
    slug: 'dell-xps-13',
    description: 'Powerful ultraportable laptop with stunning InfinityEdge display.',
    price: 91217,
    originalPrice: 99517,
    discount: 8,
    category: 'Electronics',
    subcategory: 'Laptops',
    brand: 'Dell',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?w=500&h=500&fit=crop&auto=format',
        alt: 'Dell XPS 13',
      },
    ],
    stock: 25,
    features: [
      'Intel Core i7',
      '13.4-inch FHD+ display',
      '16GB RAM',
      'Premium build',
    ],
    tags: ['laptop', 'dell', 'windows', 'ultrabook'],
    isFeatured: true,
  },
  {
    name: 'AirPods Pro (2nd Gen)',
    slug: 'airpods-pro-2',
    description: 'Active Noise Cancellation, Adaptive Audio, and Personalized Spatial Audio.',
    price: 20667,
    category: 'Electronics',
    subcategory: 'Audio',
    brand: 'Apple',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1606841837239-c5a1a4a07af7?w=500&h=500&fit=crop&auto=format',
        alt: 'AirPods Pro 2',
      },
    ],
    stock: 150,
    features: [
      'Active Noise Cancellation',
      'Adaptive Audio',
      'Personalized Spatial Audio',
      'MagSafe charging',
    ],
    tags: ['earbuds', 'wireless', 'apple', 'anc'],
    isFeatured: true,
  },
  {
    name: 'Canon EOS R6 Mark II',
    slug: 'canon-eos-r6-mark-ii',
    description: 'Professional mirrorless camera with 24.2MP sensor and advanced autofocus.',
    price: 207917,
    category: 'Electronics',
    subcategory: 'Cameras',
    brand: 'Canon',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1606983340126-99ab4feaa64a?w=500&h=500&fit=crop&auto=format',
        alt: 'Canon EOS R6 Mark II',
      },
    ],
    stock: 15,
    features: [
      '24.2MP Full-Frame sensor',
      '40fps continuous shooting',
      'In-body stabilization',
      '4K 60p video',
    ],
    tags: ['camera', 'mirrorless', 'photography', 'professional'],
    isFeatured: true,
  },
  {
    name: 'Adidas Ultraboost 22',
    slug: 'adidas-ultraboost-22',
    description: 'Premium running shoes with responsive Boost cushioning.',
    price: 14940,
    originalPrice: 16600,
    discount: 10,
    category: 'Fashion',
    subcategory: 'Shoes',
    brand: 'Adidas',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500&h=500&fit=crop&auto=format',
        alt: 'Adidas Ultraboost 22',
      },
    ],
    stock: 120,
    features: [
      'Boost cushioning',
      'Primeknit upper',
      'Continental rubber outsole',
      'Energy return',
    ],
    tags: ['shoes', 'running', 'adidas', 'sports'],
  },
  {
    name: 'Levi\'s 501 Original Jeans',
    slug: 'levis-501-original-jeans',
    description: 'Iconic straight-fit jeans that started it all.',
    price: 4980,
    category: 'Fashion',
    subcategory: 'Clothing',
    brand: 'Levi\'s',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1542272454315-7f6c8b0620b6?w=500&h=500&fit=crop&auto=format',
        alt: 'Levi\'s 501 Jeans',
      },
    ],
    stock: 180,
    features: [
      'Original straight fit',
      'Button fly',
      '100% cotton denim',
      'Classic design',
    ],
    tags: ['jeans', 'denim', 'casual', 'clothing'],
  },
  {
    name: 'Dyson V15 Detect',
    slug: 'dyson-v15-detect',
    description: 'Powerful cordless vacuum with laser dust detection.',
    price: 57890,
    category: 'Home & Living',
    subcategory: 'Appliances',
    brand: 'Dyson',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?w=500&h=500&fit=crop&auto=format',
        alt: 'Dyson V15 Detect',
      },
    ],
    stock: 45,
    features: [
      'Laser dust detection',
      'HEPA filtration',
      '60-minute runtime',
      'LCD screen',
    ],
    tags: ['vacuum', 'cordless', 'cleaning', 'appliance'],
  },
  {
    name: 'KitchenAid Stand Mixer',
    slug: 'kitchenaid-stand-mixer',
    description: 'Professional-grade stand mixer for all your baking needs.',
    price: 37305,
    category: 'Home & Living',
    subcategory: 'Kitchen',
    brand: 'KitchenAid',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?w=500&h=500&fit=crop&auto=format',
        alt: 'KitchenAid Stand Mixer',
      },
    ],
    stock: 60,
    features: [
      '5-quart capacity',
      '10-speed settings',
      'Tilt-head design',
      'Multiple attachments',
    ],
    tags: ['mixer', 'baking', 'kitchen', 'appliance'],
  },
  {
    name: 'Nike Dri-FIT T-Shirt',
    slug: 'nike-dri-fit-tshirt',
    description: 'Moisture-wicking athletic t-shirt for peak performance.',
    price: 2075,
    category: 'Fashion',
    subcategory: 'Clothing',
    brand: 'Nike',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&h=500&fit=crop&auto=format',
        alt: 'Nike Dri-FIT T-Shirt',
      },
    ],
    stock: 300,
    features: [
      'Dri-FIT technology',
      'Breathable fabric',
      'Athletic fit',
      'Multiple colors',
    ],
    tags: ['tshirt', 'athletic', 'nike', 'sportswear'],
  },
  {
    name: 'iPad Pro 12.9"',
    slug: 'ipad-pro-12-9',
    description: 'Powerful tablet with M2 chip and stunning Liquid Retina XDR display.',
    price: 99517,
    originalPrice: 107817,
    discount: 8,
    category: 'Electronics',
    subcategory: 'Tablets',
    brand: 'Apple',
    images: [
      {
        url: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500&h=500&fit=crop&auto=format',
        alt: 'iPad Pro 12.9',
      },
    ],
    stock: 35,
    features: [
      'M2 chip',
      '12.9-inch XDR display',
      'Apple Pencil support',
      '5G connectivity',
    ],
    tags: ['tablet', 'ipad', 'apple', 'creative'],
    isFeatured: true,
  },
];

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB Connected');
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

// Import data
const importData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany();
    await Product.deleteMany();
    console.log('🗑️  Existing data cleared');

    // Create users (using create to trigger password hashing)
    const createdUsers = await User.create(users);
    console.log(`✅ ${createdUsers.length} users created`);

    // Add seller to products (using admin user)
    const adminUser = createdUsers[0];
    const productsWithSeller = products.map((product) => ({
      ...product,
      seller: adminUser._id,
    }));

    // Create products
    const createdProducts = await Product.insertMany(productsWithSeller);
    console.log(`✅ ${createdProducts.length} products created`);

    console.log('\n✅ Sample data imported successfully!');
    console.log('\n📧 Admin Login:');
    console.log('   Email: admin@ecommerce.com');
    console.log('   Password: admin123');
    console.log('\n📧 User Login:');
    console.log('   Email: john@example.com');
    console.log('   Password: user123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error importing data:', error.message);
    process.exit(1);
  }
};

// Destroy data
const destroyData = async () => {
  try {
    await connectDB();

    await User.deleteMany();
    await Product.deleteMany();

    console.log('🗑️  All data destroyed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error destroying data:', error.message);
    process.exit(1);
  }
};

// Run based on command line argument
if (process.argv[2] === '-d') {
  destroyData();
} else {
  importData();
}
