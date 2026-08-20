const mongoose = require("mongoose");

const OrderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    image: {
      type: String,
      default: "",
    },

    price: {
      type: Number,
      required: true,
      min: 0,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    salePrice: {
      type: Number,
      default: 0,
      min: 0,
    },

    itemTotal: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  { _id: false }
);

const AddressSchema = new mongoose.Schema(
  {
    address: {
      type: String,
      required: true,
      trim: true,
    },

    city: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    pincode: {
      type: String,
      required: true,
      trim: true,
    },

    notes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  { _id: false }
);

const OrderSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    cartItems: {
      type: [OrderItemSchema],
      required: true,
      validate: {
        validator: function (items) {
          return Array.isArray(items) && items.length > 0;
        },
        message: "Order must contain at least one item",
      },
    },

    addressInfo: {
      type: AddressSchema,
      required: true,
    },

    orderStatus: {
      type: String,
      enum: [
        "pending",
        "confirmed",
        "processing",
        "shipped",
        "delivered",
        "cancelled",
        "rejected",
      ],
      default: "pending",
      index: true,
    },

    paymentMethod: {
      type: String,
      enum: ["cod", "esewa"],
      default: "cod",
      index: true,
    },

    paymentStatus: {
      type: String,
      enum: [
        "pending",
        "paid",
        "failed",
        "refunded",
      ],
      default: "pending",
      index: true,
    },

    // Original application amount
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    // eSewa NPR amount
    totalAmountNpr: {
      type: Number,
      default: null,
      min: 0,
    },

    orderDate: {
      type: Date,
      default: Date.now,
      index: true,
    },

    paymentId: {
      type: String,
      default: null,
      trim: true,
    },

    transactionId: {
      type: String,
      default: null,
      trim: true,
    },

    paymentResponse: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },

    notes: {
      type: String,
      default: "",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

OrderSchema.index({
  userId: 1,
  orderDate: -1,
});

OrderSchema.index({
  orderStatus: 1,
  orderDate: -1,
});

OrderSchema.index({
  paymentStatus: 1,
  paymentMethod: 1,
});

module.exports = mongoose.model("Order", OrderSchema);