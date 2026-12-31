const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema(
  {
    userName: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      enum: ["user", "seller", "admin"],
      default: "user",
    },

    // Seller information
    sellerProfile: {
      isSeller: {
        type: Boolean,
        default: false,
      },

      verificationStatus: {
        type: String,
        enum: ["not_applied", "pending", "approved", "rejected"],
        default: "not_applied",
      },

      storeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Seller",
        default: null,
      },
    },

    // Customer location
    location: {
      province: {
        type: String,
        default: "",
      },

      district: {
        type: String,
        default: "",
      },

      city: {
        type: String,
        default: "",
      },

      area: {
        type: String,
        default: "",
      },
    },

    // User preferences for recommendation system
    preferences: {
      categories: [
        {
          type: String,
        },
      ],

      favoriteProducts: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },
      ],
    },

    isActive: {
      type: Boolean,
      default: true,
    },

    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", UserSchema);

module.exports = User;