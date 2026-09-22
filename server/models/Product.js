const mongoose = require("mongoose");

const ProductSchema = new mongoose.Schema(
  {
    image: String,
    title: String,
    description: String,
    category: String,
    brand: String,
    price: Number,
    salePrice: Number,
    totalStock: Number,
    size: String,
    color: String,
    sizes: [String],
    colors: [String],
    sizeStock: { type: Map, of: Number, default: {} },
    colorStock: { type: Map, of: Number, default: {} },
    variants: [
      {
        _id: false,
        size: String,
        color: String,
        stock: { type: Number, min: 0, default: 0 },
      },
    ],
    averageReview: Number,
  },
  { timestamps: true },
);

module.exports = mongoose.model("Product", ProductSchema);
