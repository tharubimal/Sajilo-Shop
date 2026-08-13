const crypto = require("crypto");

const {
  buildEsewaPayment,
  verifyEsewaCallback,
  checkEsewaStatus,
  convertUsdToNpr,
} = require("../../helpers/esewa");

const Order = require("../../models/Order");
const Cart = require("../../models/Cart");
const Product = require("../../models/Product");

// =====================================================
// CASH ON DELIVERY / NORMAL ORDER
// =====================================================

const createOrder = async (req, res) => {
  try {
    const {
      userId,
      cartItems,
      addressInfo,
      orderStatus,
      paymentMethod,
      paymentStatus,
      totalAmount,
      orderDate,
      orderUpdateDate,
      cartId,
    } = req.body;

    const order = new Order({
      userId,
      cartId,
      cartItems,
      addressInfo,

      orderStatus: orderStatus || "pending",

      paymentMethod: paymentMethod || "cod",

      paymentStatus: paymentStatus || "pending",

      totalAmount,

      orderDate,
      orderUpdateDate,

      paymentId: "",
      payerId: "",
    });

    await order.save();

    res.status(201).json({
      success: true,
      message: "Order created successfully",
      data: order,
    });
  } catch (error) {
    console.error("Create order error:", error);

    res.status(500).json({
      success: false,
      message: "Error while creating order",
      error: error.message,
    });
  }
};

// =====================================================
// COMPLETE NORMAL ORDER / COD
// =====================================================

const capturePayment = async (req, res) => {
  try {
    const { orderId, paymentId, payerId } = req.body;

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order cannot be found",
      });
    }

    order.paymentStatus = "paid";
    order.orderStatus = "confirmed";

    order.paymentId = paymentId || "";
    order.payerId = payerId || "";

    for (const item of order.cartItems) {
      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      if (product.totalStock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Not enough stock for ${product.title}`,
        });
      }

      product.totalStock -= item.quantity;

      await product.save();
    }

    if (order.cartId) {
      await Cart.findByIdAndDelete(order.cartId);
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order confirmed",
      data: order,
    });
  } catch (error) {
    console.error("Capture payment error:", error);

    res.status(500).json({
      success: false,
      message: "Error while completing order",
      error: error.message,
    });
  }
};

// =====================================================
// ESEWA - CREATE PAYMENT
// =====================================================

const createEsewaOrder = async (req, res) => {
  try {
    const {
      userId,
      cartItems,
      addressInfo,
      orderStatus,
      paymentStatus,
      totalAmount,
      orderDate,
      orderUpdateDate,
      cartId,
    } = req.body;

    const usdAmount = Number(totalAmount);

    if (!Number.isFinite(usdAmount) || usdAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order amount",
      });
    }

    // Convert USD to NPR
    const amount = convertUsdToNpr(usdAmount);

    // Generate unique transaction ID
    const transactionUuid =
      `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;

    // Create pending order
    const order = new Order({
      userId,
      cartId,
      cartItems,
      addressInfo,

      orderStatus: orderStatus || "pending",

      paymentMethod: "esewa",

      paymentStatus: paymentStatus || "pending",

      // Original USD amount
      totalAmount: usdAmount,

      // NPR amount sent to eSewa
      totalAmountNpr: amount,

      orderDate,
      orderUpdateDate,

      paymentId: "",
      payerId: "",

      transactionUuid,
    });

    await order.save();

    // Make sure FRONTEND_URL exists
    const frontendUrl = process.env.FRONTEND_URL;

    if (!frontendUrl) {
      return res.status(500).json({
        success: false,
        message: "FRONTEND_URL is not configured",
      });
    }

    // IMPORTANT:
    // eSewa requires a complete HTTP/HTTPS URL
    const successUrl = `${frontendUrl}/shop/esewa-return`;
    const failureUrl = `${frontendUrl}/shop/esewa-cancel`;

    console.log("eSewa success URL:", successUrl);
    console.log("eSewa failure URL:", failureUrl);

    const payment = buildEsewaPayment({
      amount,
      taxAmount: 0,
      totalAmount: amount,
      transactionUuid,
      successUrl,
      failureUrl,
    });

    res.status(201).json({
      success: true,
      gatewayUrl: payment.gatewayUrl,
      fields: payment.fields,
      orderId: order._id,
    });
  } catch (error) {
    console.error("eSewa create order error:", error);

    res.status(500).json({
      success: false,
      message: "Error while creating eSewa payment",
      error: error.message,
    });
  }
};

// =====================================================
// ESEWA - VERIFY PAYMENT
// =====================================================

const verifyEsewaPayment = async (req, res) => {
  try {
    const { data, orderId } = req.body;

    if (!data) {
      return res.status(400).json({
        success: false,
        message: "Missing eSewa callback data",
      });
    }

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: "Missing order ID",
      });
    }

    // Verify callback signature
    let payload;

    try {
      payload = verifyEsewaCallback(data);
    } catch (error) {
      console.error("eSewa signature error:", error);

      return res.status(400).json({
        success: false,
        message: "Payment verification failed",
      });
    }

    const order = await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Prevent duplicate verification
    if (order.paymentStatus === "paid") {
      return res.status(200).json({
        success: true,
        message: "Payment already verified",
        data: order,
      });
    }

    // Verify transaction UUID
    if (payload.transaction_uuid !== order.transactionUuid) {
      return res.status(400).json({
        success: false,
        message: "Transaction ID does not match",
      });
    }

    // Verify amount
    if (
      Number(payload.total_amount) !==
      Number(order.totalAmountNpr)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment amount does not match",
      });
    }

    // Check payment directly with eSewa
    const statusResult = await checkEsewaStatus({
      transactionUuid: order.transactionUuid,
      totalAmount: Number(order.totalAmountNpr).toFixed(2),
    });

    console.log("eSewa status:", statusResult);

    if (statusResult.status !== "COMPLETE") {
      return res.status(400).json({
        success: false,
        message:
          `Payment not completed: ${statusResult.status}`,
      });
    }

    // Payment successful
    order.paymentStatus = "paid";
    order.orderStatus = "confirmed";

    order.paymentId =
      payload.transaction_code ||
      payload.transaction_uuid;

    // Reduce stock
    for (const item of order.cartItems) {
      const product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      if (product.totalStock < item.quantity) {
        return res.status(400).json({
          success: false,
          message:
            `Not enough stock for ${product.title}`,
        });
      }

      product.totalStock -= item.quantity;

      await product.save();
    }

    // Delete cart
    if (order.cartId) {
      await Cart.findByIdAndDelete(order.cartId);
    }

    await order.save();

    res.status(200).json({
      success: true,
      message: "eSewa payment successful",
      data: order,
    });
  } catch (error) {
    console.error("eSewa verification error:", error);

    res.status(500).json({
      success: false,
      message: "Error while verifying eSewa payment",
      error: error.message,
    });
  }
};

// =====================================================
// GET USER ORDERS
// =====================================================

const getAllOrdersByUser = async (req, res) => {
  try {
    const { userId } = req.params;

    const orders = await Order.find({ userId }).sort({
      orderDate: -1,
    });

    if (!orders.length) {
      return res.status(404).json({
        success: false,
        message: "No orders found",
      });
    }

    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.error("Get user orders error:", error);

    res.status(500).json({
      success: false,
      message: "Error while getting orders",
      error: error.message,
    });
  }
};

// =====================================================
// GET ORDER DETAILS
// =====================================================

const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Get order details error:", error);

    res.status(500).json({
      success: false,
      message: "Error while getting order details",
      error: error.message,
    });
  }
};

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
  createOrder,
  capturePayment,
  createEsewaOrder,
  verifyEsewaPayment,
  getAllOrdersByUser,
  getOrderDetails,
};