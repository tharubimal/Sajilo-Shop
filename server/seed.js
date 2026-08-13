/**
 * Seeds the database with demo data so the app has something to show:
 * - An admin account and a regular shopper account
 * - A set of sample products across every category/brand the UI filters expect
 * - A couple of homepage "feature" banner entries
 *
 * Run with:  npm run seed   (from the server/ directory)
 * Safe to re-run - it clears existing Product/Feature/demo User docs first.
 */
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const Product = require("./models/Product");
const User = require("./models/User");
const Feature = require("./models/Feature");

// Self-contained SVG placeholder images encoded as data URIs - these render
// instantly with zero network calls, so they work even if an external
// placeholder service (e.g. placehold.co) is blocked or unreachable on your
// network. Swap these out for real product photos whenever you're ready.
function placeholderImage(label, { w = 600, h = 750, bg = "#e2e8f0", fg = "#334155" } = {}) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <rect width="100%" height="100%" fill="${bg}"/>
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
      font-family="Arial, sans-serif" font-size="${Math.round(w / 14)}" fill="${fg}">${label}</text>
  </svg>`;
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
}

const demoProducts = [
  {
    image: placeholderImage("Nike Tee", { bg: "#fee2e2", fg: "#7f1d1d" }),
    title: "Nike Classic Crew Tee",
    description: "A soft cotton crew-neck tee for everyday wear.",
    category: "men",
    brand: "nike",
    price: 35,
    salePrice: 28,
    totalStock: 40,
    averageReview: 4.4,
  },
  {
    image: placeholderImage("Adidas Hoodie", { bg: "#dbeafe", fg: "#1e3a8a" }),
    title: "Adidas Essentials Hoodie",
    description: "Warm fleece hoodie with the classic three-stripe branding.",
    category: "men",
    brand: "adidas",
    price: 65,
    salePrice: 0,
    totalStock: 25,
    averageReview: 4.6,
  },
  {
    image: placeholderImage("Zara Dress", { bg: "#fce7f3", fg: "#831843" }),
    title: "Zara Floral Summer Dress",
    description: "Lightweight floral dress, perfect for warm days.",
    category: "women",
    brand: "zara",
    price: 55,
    salePrice: 42,
    totalStock: 18,
    averageReview: 4.2,
  },
  {
    image: placeholderImage("H&M Blouse", { bg: "#fef3c7", fg: "#78350f" }),
    title: "H&M Linen Blouse",
    description: "Breathable linen-blend blouse for a relaxed office look.",
    category: "women",
    brand: "h&m",
    price: 30,
    salePrice: 0,
    totalStock: 30,
    averageReview: 4.0,
  },
  {
    image: placeholderImage("Puma Kids", { bg: "#ccfbf1", fg: "#134e4a" }),
    title: "Puma Kids Track Jacket",
    description: "Durable, easy-wash track jacket sized for kids.",
    category: "kids",
    brand: "puma",
    price: 40,
    salePrice: 32,
    totalStock: 20,
    averageReview: 4.5,
  },
  {
    image: placeholderImage("Levi's Jeans", { bg: "#e0e7ff", fg: "#312e81" }),
    title: "Levi's 501 Original Jeans",
    description: "The classic straight-leg denim that started it all.",
    category: "men",
    brand: "levi",
    price: 90,
    salePrice: 0,
    totalStock: 22,
    averageReview: 4.7,
  },
  {
    image: placeholderImage("Nike Sneakers", { bg: "#fee2e2", fg: "#7f1d1d" }),
    title: "Nike Air Runner Sneakers",
    description: "Lightweight running sneakers with responsive cushioning.",
    category: "footwear",
    brand: "nike",
    price: 110,
    salePrice: 89,
    totalStock: 15,
    averageReview: 4.8,
  },
  {
    image: placeholderImage("Adidas Sneakers", { bg: "#dbeafe", fg: "#1e3a8a" }),
    title: "Adidas Cloudfoam Trainers",
    description: "Everyday trainers with a plush cloudfoam midsole.",
    category: "footwear",
    brand: "adidas",
    price: 85,
    salePrice: 0,
    totalStock: 20,
    averageReview: 4.3,
  },
  {
    image: placeholderImage("Zara Bag", { bg: "#fce7f3", fg: "#831843" }),
    title: "Zara Structured Tote Bag",
    description: "A structured faux-leather tote for work or weekends.",
    category: "accessories",
    brand: "zara",
    price: 48,
    salePrice: 39,
    totalStock: 12,
    averageReview: 4.1,
  },
  {
    image: placeholderImage("Puma Cap", { bg: "#ccfbf1", fg: "#134e4a" }),
    title: "Puma Sport Cap",
    description: "Adjustable cap with embroidered logo, one size fits most.",
    category: "accessories",
    brand: "puma",
    price: 20,
    salePrice: 0,
    totalStock: 50,
    averageReview: 4.0,
  },
  {
    image: placeholderImage("H&M Kids Tee", { bg: "#fef3c7", fg: "#78350f" }),
    title: "H&M Kids Graphic Tee",
    description: "Fun printed tee made from soft organic cotton.",
    category: "kids",
    brand: "h&m",
    price: 15,
    salePrice: 12,
    totalStock: 35,
    averageReview: 4.3,
  },
  {
    image: placeholderImage("Levi's Jacket", { bg: "#e0e7ff", fg: "#312e81" }),
    title: "Levi's Trucker Jacket",
    description: "The iconic denim jacket, unisex fit.",
    category: "women",
    brand: "levi",
    price: 100,
    salePrice: 0,
    totalStock: 10,
    averageReview: 4.6,
  },
  {
    image: placeholderImage("Nike Shorts", { bg: "#fee2e2", fg: "#7f1d1d" }),
    title: "Nike Dri-FIT Running Shorts",
    description: "Sweat-wicking shorts built for training and running.",
    category: "men",
    brand: "nike",
    price: 32,
    salePrice: 25,
    totalStock: 45,
    averageReview: 4.3,
  },
  {
    image: placeholderImage("Adidas Leggings", { bg: "#dbeafe", fg: "#1e3a8a" }),
    title: "Adidas Aeroready Leggings",
    description: "High-waisted leggings with four-way stretch fabric.",
    category: "women",
    brand: "adidas",
    price: 45,
    salePrice: 0,
    totalStock: 28,
    averageReview: 4.5,
  },
  {
    image: placeholderImage("Zara Blazer", { bg: "#fce7f3", fg: "#831843" }),
    title: "Zara Tailored Blazer",
    description: "A structured blazer that dresses up any outfit.",
    category: "women",
    brand: "zara",
    price: 79,
    salePrice: 60,
    totalStock: 14,
    averageReview: 4.4,
  },
  {
    image: placeholderImage("H&M Shirt", { bg: "#fef3c7", fg: "#78350f" }),
    title: "H&M Slim Fit Oxford Shirt",
    description: "A wardrobe staple in breathable cotton oxford cloth.",
    category: "men",
    brand: "h&m",
    price: 34,
    salePrice: 0,
    totalStock: 33,
    averageReview: 4.1,
  },
  {
    image: placeholderImage("Puma Sandals", { bg: "#ccfbf1", fg: "#134e4a" }),
    title: "Puma Sport Slides",
    description: "Cushioned slide sandals for post-workout comfort.",
    category: "footwear",
    brand: "puma",
    price: 25,
    salePrice: 18,
    totalStock: 38,
    averageReview: 4.2,
  },
  {
    image: placeholderImage("Levi's Kids Denim", { bg: "#e0e7ff", fg: "#312e81" }),
    title: "Levi's Kids Denim Overalls",
    description: "Durable everyday denim overalls sized for kids.",
    category: "kids",
    brand: "levi",
    price: 38,
    salePrice: 0,
    totalStock: 16,
    averageReview: 4.5,
  },
  {
    image: placeholderImage("Nike Sunglasses", { bg: "#fee2e2", fg: "#7f1d1d" }),
    title: "Nike Sport Sunglasses",
    description: "UV-protective wraparound sunglasses for active days.",
    category: "accessories",
    brand: "nike",
    price: 55,
    salePrice: 44,
    totalStock: 24,
    averageReview: 4.0,
  },
];

const demoFeatures = [
  { image: placeholderImage("Summer Sale", { w: 1400, h: 400, bg: "#fee2e2", fg: "#7f1d1d" }) },
  { image: placeholderImage("New Arrivals", { w: 1400, h: 400, bg: "#dbeafe", fg: "#1e3a8a" }) },
  { image: placeholderImage("EVERYDAY STYLE", { w: 1400, h: 400, bg: "#ccfbf1", fg: "#134e4a" }) },
];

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

async function seed() {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is not set - check your server/.env file.");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB for seeding");

  await Product.deleteMany({});
  await Feature.deleteMany({});
  await User.deleteMany({
    email: { $in: demoUsers.map((u) => u.email) },
  });

  await Product.insertMany(demoProducts);
  console.log(`Inserted ${demoProducts.length} demo products`);

  await Feature.insertMany(demoFeatures);
  console.log(`Inserted ${demoFeatures.length} demo feature banners`);

  for (const demoUser of demoUsers) {
    const hashPassword = await bcrypt.hash(demoUser.password, 12);
    await User.create({ ...demoUser, password: hashPassword });
  }
  console.log(`Inserted ${demoUsers.length} demo users`);

  console.log("\nDemo login credentials:");
  demoUsers.forEach((u) =>
    console.log(`  ${u.role.padEnd(5)} -> email: ${u.email}  password: ${u.password}`)
  );

  await mongoose.disconnect();
  console.log("\nDone. Disconnected from MongoDB.");
}

seed().catch((err) => {
  console.error("Seeding failed:", err);
  process.exit(1);
});