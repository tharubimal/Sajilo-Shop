/**
 * Sajilo Shop - Demo Database Seeder
 *
 * Run from server folder:
 * npm run seed
 *
 * Creates:
 * - 20 demo products with remote images
 * - 3 homepage feature banners
 * - 1 admin account
 * - 1 shopper account
 *
 * Safe to re-run.
 */

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const Product = require("./models/Product");
const User = require("./models/User");
const Feature = require("./models/Feature");

// ======================================================
// DEMO PRODUCTS
// ======================================================

const demoProducts = [
  // 1
  {
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
    title: "Nike Classic Crew Tee",
    description: "A soft cotton crew-neck tee for everyday casual wear.",
    category: "men",
    brand: "nike",
    price: 5499,
    salePrice: 4499,
    totalStock: 40,
    averageReview: 4.4,
  },

  // 2
  {
    image:
      "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80",
    title: "Adidas Essentials Hoodie",
    description: "Warm fleece hoodie with a comfortable everyday fit.",
    category: "men",
    brand: "adidas",
    price: 8999,
    salePrice: 0,
    totalStock: 25,
    averageReview: 4.6,
  },

  // 3
  {
    image:
      "https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80",
    title: "Zara Floral Summer Dress",
    description: "Lightweight floral summer dress perfect for warm days.",
    category: "women",
    brand: "zara",
    price: 6499,
    salePrice: 5299,
    totalStock: 18,
    averageReview: 4.2,
  },

  // 4
  {
    image:
      "https://images.unsplash.com/photo-1564257577054-2e9e7e8b7c6e?auto=format&fit=crop&w=800&q=80",
    title: "H&M Linen Blouse",
    description: "Breathable linen-blend blouse for a relaxed stylish look.",
    category: "women",
    brand: "h&m",
    price: 3999,
    salePrice: 0,
    totalStock: 30,
    averageReview: 4.0,
  },

  // 5
  {
    image:
      "https://images.unsplash.com/photo-1519457431-44ccd64a579b?auto=format&fit=crop&w=800&q=80",
    title: "Puma Kids Track Jacket",
    description: "Comfortable and durable track jacket designed for kids.",
    category: "kids",
    brand: "puma",
    price: 5499,
    salePrice: 4499,
    totalStock: 20,
    averageReview: 4.5,
  },

  // 6
  {
    image:
      "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80",
    title: "Levi's 501 Original Jeans",
    description: "Classic straight-leg denim with an iconic timeless design.",
    category: "men",
    brand: "levi",
    price: 9999,
    salePrice: 0,
    totalStock: 22,
    sizes: ["29", "30", "31", "32"],
    colors: ["Black", "Blue", "White", "Gray", "Navy", "Brown"],
    averageReview: 4.7,
  },

  // 7
  {
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
    title: "Nike Air Runner Sneakers",
    description: "Lightweight running sneakers with responsive cushioning.",
    category: "footwear",
    brand: "nike",
    price: 15999,
    salePrice: 12999,
    totalStock: 15,
    averageReview: 4.8,
  },

  // 8
  {
    image:
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
    title: "Adidas Cloudfoam Trainers",
    description: "Everyday trainers with a comfortable cushioned sole.",
    category: "footwear",
    brand: "adidas",
    price: 11999,
    salePrice: 0,
    totalStock: 20,
    averageReview: 4.3,
  },

  // 9
  {
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80",
    title: "Zara Structured Tote Bag",
    description: "Stylish structured tote bag suitable for work and weekends.",
    category: "accessories",
    brand: "zara",
    price: 5999,
    salePrice: 4999,
    totalStock: 12,
    averageReview: 4.1,
  },

  // 10
  {
    image:
      "https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=800&q=80",
    title: "Puma Sport Cap",
    description: "Adjustable sports cap with a comfortable everyday fit.",
    category: "accessories",
    brand: "puma",
    price: 2499,
    salePrice: 0,
    totalStock: 50,
    sizes: ["One Size"],
    colors: ["Black", "Blue", "White", "Gray", "Navy", "Brown"],
    averageReview: 4.0,
  },

  // 11
  {
    image:
      "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=800&q=80",
    title: "H&M Kids Graphic Tee",
    description: "Soft cotton graphic T-shirt designed for everyday kids wear.",
    category: "kids",
    brand: "h&m",
    price: 2299,
    salePrice: 1799,
    totalStock: 35,
    averageReview: 4.3,
  },

  // 12
  {
    image:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80",
    title: "Levi's Trucker Jacket",
    description: "Iconic denim jacket with a classic unisex design.",
    category: "women",
    brand: "levi",
    price: 12999,
    salePrice: 0,
    totalStock: 10,
    averageReview: 4.6,
  },

  // 13
  {
    image:
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=800&q=80",
    title: "Nike Dri-FIT Running Shorts",
    description:
      "Sweat-wicking running shorts built for training and exercise.",
    category: "men",
    brand: "nike",
    price: 4499,
    salePrice: 3499,
    totalStock: 45,
    sizes: ["29", "30", "31", "32"],
    colors: ["Black", "Blue", "White", "Gray", "Navy", "Brown"],
    averageReview: 4.3,
  },

  // 14
  {
    image:
      "https://images.unsplash.com/photo-1506629905607-d9d9b0e7a9e2?auto=format&fit=crop&w=800&q=80",
    title: "Adidas Aeroready Leggings",
    description:
      "Comfortable high-waisted leggings with flexible stretch fabric.",
    category: "women",
    brand: "adidas",
    price: 5499,
    salePrice: 0,
    totalStock: 28,
    averageReview: 4.5,
  },

  // 15
  {
    image:
      "https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&w=800&q=80",
    title: "Zara Tailored Blazer",
    description: "Elegant structured blazer suitable for formal occasions.",
    category: "women",
    brand: "zara",
    price: 8999,
    salePrice: 6999,
    totalStock: 14,
    averageReview: 4.4,
  },

  // 16
  {
    image:
      "https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?auto=format&fit=crop&w=800&q=80",
    title: "H&M Slim Fit Oxford Shirt",
    description: "Classic breathable cotton Oxford shirt for everyday wear.",
    category: "men",
    brand: "h&m",
    price: 3999,
    salePrice: 0,
    totalStock: 33,
    averageReview: 4.1,
  },

  // 17
  {
    image:
      "https://images.unsplash.com/photo-1603487742131-4160ec999306?auto=format&fit=crop&w=800&q=80",
    title: "Puma Sport Slides",
    description:
      "Comfortable cushioned slides for casual and post-workout use.",
    category: "footwear",
    brand: "puma",
    price: 3499,
    salePrice: 2799,
    totalStock: 38,
    averageReview: 4.2,
  },

  // 18
  {
    image:
      "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?auto=format&fit=crop&w=800&q=80",
    title: "Levi's Kids Denim Overalls",
    description: "Durable denim overalls designed for comfortable kids wear.",
    category: "kids",
    brand: "levi",
    price: 4999,
    salePrice: 0,
    totalStock: 16,
    averageReview: 4.5,
  },

  // 19
  {
    image:
      "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80",
    title: "Nike Sport Sunglasses",
    description: "Sport sunglasses with UV protection for active outdoor days.",
    category: "accessories",
    brand: "nike",
    price: 6499,
    salePrice: 5499,
    totalStock: 24,
    averageReview: 4.0,
  },

  // 20
  {
    image:
      "https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?auto=format&fit=crop&w=800&q=80",
    title: "Adidas Performance T-Shirt",
    description:
      "Lightweight performance T-shirt designed for workouts and sports.",
    category: "men",
    brand: "adidas",
    price: 3999,
    salePrice: 3299,
    totalStock: 30,
    averageReview: 4.4,
  },
];

const defaultOptionsByCategory = {
  kids: ["2T", "4T", "6", "8", "10", "12"],
  footwear: ["39", "40", "41", "42"],
  accessories: ["One Size"],
  default: ["S", "M", "L", "XL"],
};

const distributeStock = (options, totalStock) => {
  const baseStock = Math.floor(totalStock / options.length);
  const remainder = totalStock % options.length;

  return Object.fromEntries(
    options.map((option, index) => [
      option,
      baseStock + (index < remainder ? 1 : 0),
    ]),
  );
};

demoProducts.forEach((product) => {
  if (!product.sizes) {
    product.sizes =
      defaultOptionsByCategory[product.category] ||
      defaultOptionsByCategory.default;
  }

  if (!product.colors) {
    product.colors = [
      "Black",
      "Blue",
      "White",
      "Gray",
      "Navy",
      "Red",
      "Green",
      "Pink",
    ];
  }

  product.sizeStock = Object.fromEntries(
    Object.entries(distributeStock(product.sizes, product.totalStock)),
  );
  product.colorStock = Object.fromEntries(
    Object.entries(distributeStock(product.colors, product.totalStock)),
  );
});

const demoJeans = demoProducts.find(
  (product) => product.title === "Levi's 501 Original Jeans",
);
demoJeans.sizeStock["30"] = 0;
demoJeans.colorStock.Blue = 0;

// ======================================================
// FEATURE BANNERS
// ======================================================

const demoFeatures = [
  {
    image:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=80",
  },
  {
    image:
      "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=1600&q=80",
  },
  {
    image:
      "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1600&q=80",
  },
];

// ======================================================
// DEMO USERS
// ======================================================

const demoUsers = [
  {
    userName: "admin",
    email: "admin@example.com",
    password: "Admin@123",
    role: "admin",
  },
  {
    userName: "demoshopper",
    email: "shopper@example.com",
    password: "Shopper@123",
    role: "user",
  },
];

// ======================================================
// SEED FUNCTION
// ======================================================

async function seed() {
  try {
    // Check MongoDB URI
    if (!process.env.MONGO_URI) {
      console.error("MONGO_URI is not set. Check your server/.env file.");

      process.exit(1);
    }

    // Connect MongoDB
    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connected to MongoDB");

    // --------------------------------------------------
    // Clear existing demo products
    // --------------------------------------------------

    await Product.deleteMany({});

    // --------------------------------------------------
    // Clear existing feature banners
    // --------------------------------------------------

    await Feature.deleteMany({});

    // --------------------------------------------------
    // Clear only demo users
    // --------------------------------------------------

    await User.deleteMany({
      email: {
        $in: demoUsers.map((user) => user.email),
      },
    });

    console.log("Old demo data cleared");

    // --------------------------------------------------
    // Insert products
    // --------------------------------------------------

    await Product.insertMany(demoProducts);

    console.log(`Inserted ${demoProducts.length} demo products`);

    // --------------------------------------------------
    // Insert feature banners
    // --------------------------------------------------

    await Feature.insertMany(demoFeatures);

    console.log(`Inserted ${demoFeatures.length} demo feature banners`);

    // --------------------------------------------------
    // Create demo users
    // --------------------------------------------------

    for (const demoUser of demoUsers) {
      const hashedPassword = await bcrypt.hash(demoUser.password, 12);

      await User.create({
        userName: demoUser.userName,
        email: demoUser.email,
        password: hashedPassword,
        role: demoUser.role,
      });
    }

    console.log(`Inserted ${demoUsers.length} demo users`);

    // --------------------------------------------------
    // Display login information
    // --------------------------------------------------

    console.log("\nDemo login credentials:");

    console.log("Admin -> email: admin@example.com | password: Admin@123");

    console.log("User  -> email: shopper@example.com | password: Shopper@123");

    console.log("\nSeed completed successfully.");

    // Disconnect
    await mongoose.disconnect();

    console.log("Disconnected from MongoDB");
  } catch (error) {
    console.error("\nSeeding failed:", error);

    try {
      await mongoose.disconnect();
    } catch (disconnectError) {
      console.error("MongoDB disconnect error:", disconnectError);
    }

    process.exit(1);
  }
}

// Run seed
seed();
