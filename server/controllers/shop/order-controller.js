const crypto = require("crypto");

const {
  buildEsewaPayment,
  verifyEsewaCallback,
  checkEsewaStatus,
} = require("../../helpers/esewa");

const Order = require("../../models/Order");
const Cart = require("../../models/Cart");
const Product = require("../../models/Product");

// =====================================================
// HELPERS
// =====================================================

const isValidObjectId = (id) => {
  return id && /^[0-9a-fA-F]{24}$/.test(id.toString());
};

// Get the actual selling price from database
const getProductSellingPrice = (product) => {
  const price = Number(product.price);
  const salePrice = Number(product.salePrice);

  // Sale price has priority
  if (
    Number.isFinite(salePrice) &&
    salePrice > 0 &&
    salePrice < price
  ) {
    return salePrice;
  }

  // Otherwise normal price
  if (
    Number.isFinite(price) &&
    price >= 0
  ) {
    return price;
  }

  return null;
};

// Validate address
const validateAddress = (addressInfo) => {
  if (!addressInfo) {
    return "Delivery address is required";
  }

  const requiredFields = [
    "address",
    "city",
    "phone",
    "pincode",
  ];

  for (const field of requiredFields) {
    if (
      !addressInfo[field] ||
      String(addressInfo[field]).trim() === ""
    ) {
      return `${field} is required`;
    }
  }

  return null;
};

// =====================================================
// BUILD VALIDATED ORDER ITEMS
// =====================================================

const buildValidatedOrderItems = async (cartItems) => {
  if (
    !Array.isArray(cartItems) ||
    cartItems.length === 0
  ) {
    throw new Error("Cart is empty");
  }

  const validatedItems = [];

  let totalAmount = 0;

  for (const item of cartItems) {
    // -----------------------------------------------
    // Product ID
    // -----------------------------------------------

    if (!item?.productId) {
      throw new Error("Product ID is missing");
    }

    if (!isValidObjectId(item.productId)) {
      throw new Error("Invalid product ID");
    }

    // -----------------------------------------------
    // Quantity
    // -----------------------------------------------

    const quantity = Number(item.quantity);

    if (
      !Number.isInteger(quantity) ||
      quantity <= 0
    ) {
      throw new Error("Invalid product quantity");
    }

    // -----------------------------------------------
    // Get product from database
    // -----------------------------------------------

    const product =
      await Product.findById(item.productId);

    if (!product) {
      throw new Error(
        `Product not found: ${item.productId}`
      );
    }

    // -----------------------------------------------
    // Stock validation
    // -----------------------------------------------

    const availableStock =
      Number(product.totalStock) || 0;

    if (availableStock < quantity) {
      throw new Error(
        `Not enough stock for ${product.title}. Available stock: ${availableStock}`
      );
    }

    // -----------------------------------------------
    // Get real selling price
    // -----------------------------------------------

    const sellingPrice =
      getProductSellingPrice(product);

    if (sellingPrice === null) {
      throw new Error(
        `Invalid price for ${product.title}`
      );
    }

    // -----------------------------------------------
    // Calculate item total
    // -----------------------------------------------

    const itemTotal =
      sellingPrice * quantity;

    // -----------------------------------------------
    // Store order item
    // -----------------------------------------------

    validatedItems.push({
      productId: product._id,

      title: product.title,

      image: product.image || "",

      price: Number(product.price) || 0,

      salePrice:
        Number(product.salePrice) || 0,

      quantity,

      itemTotal: Number(
        itemTotal.toFixed(2)
      ),
    });

    // -----------------------------------------------
    // Add to total
    // -----------------------------------------------

    totalAmount += itemTotal;
  }

  return {
    cartItems: validatedItems,

    // Product prices are already NPR
    totalAmount: Number(
      totalAmount.toFixed(2)
    ),
  };
};

// =====================================================
// CREATE COD ORDER
// =====================================================

const createOrder = async (req, res) => {
  try {
    const {
      userId,
      cartItems,
      addressInfo,
    } = req.body;

    // -----------------------------------------------
    // Validate user
    // -----------------------------------------------

    if (
      !userId ||
      !isValidObjectId(userId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid user ID is required",
      });
    }

    // -----------------------------------------------
    // Validate address
    // -----------------------------------------------

    const addressError =
      validateAddress(addressInfo);

    if (addressError) {
      return res.status(400).json({
        success: false,
        message: addressError,
      });
    }

    // -----------------------------------------------
    // Validate cart and prices
    // -----------------------------------------------

    const validatedOrder =
      await buildValidatedOrderItems(
        cartItems
      );

    // -----------------------------------------------
    // Reduce stock
    // -----------------------------------------------

    for (
      const item of validatedOrder.cartItems
    ) {
      const updatedProduct =
        await Product.findOneAndUpdate(
          {
            _id: item.productId,

            totalStock: {
              $gte: item.quantity,
            },
          },

          {
            $inc: {
              totalStock:
                -item.quantity,
            },
          },

          {
            new: true,
          }
        );

      if (!updatedProduct) {
        return res.status(400).json({
          success: false,
          message:
            `Not enough stock for ${item.title}`,
        });
      }
    }

    // -----------------------------------------------
    // Create COD order
    // -----------------------------------------------

    const order = new Order({
      userId,

      cartItems:
        validatedOrder.cartItems,

      addressInfo: {
        address:
          addressInfo.address.trim(),

        city:
          addressInfo.city.trim(),

        phone:
          addressInfo.phone.trim(),

        pincode:
          addressInfo.pincode.trim(),

        notes:
          addressInfo.notes?.trim() || "",
      },

      orderStatus: "confirmed",

      paymentMethod: "cod",

      paymentStatus: "pending",

      // NPR
      totalAmount:
        validatedOrder.totalAmount,

      // NPR
      totalAmountNpr:
        validatedOrder.totalAmount,

      orderDate: new Date(),
    });

    const createdOrder =
      await order.save();

    // -----------------------------------------------
    // Clear cart
    // -----------------------------------------------

    await Cart.findOneAndUpdate(
      { userId },

      {
        $set: {
          items: [],
        },
      }
    );

    return res.status(201).json({
      success: true,

      message:
        "COD order created successfully",

      orderId:
        createdOrder._id,

      data:
        createdOrder,
    });

  } catch (error) {
    console.error(
      "Create COD order error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        error.message ||
        "Error while creating order",
    });
  }
};

// =====================================================
// CAPTURE COD PAYMENT
// =====================================================

const capturePayment = async (req, res) => {
  try {
    const {
      orderId,
      paymentId,
    } = req.body;

    // -----------------------------------------------
    // Validate order ID
    // -----------------------------------------------

    if (
      !orderId ||
      !isValidObjectId(orderId)
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Valid order ID is required",
      });
    }

    // -----------------------------------------------
    // Find order
    // -----------------------------------------------

    const order =
      await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,
        message:
          "Order not found",
      });
    }

    // -----------------------------------------------
    // Check payment method
    // -----------------------------------------------

    if (
      order.paymentMethod !== "cod"
    ) {
      return res.status(400).json({
        success: false,
        message:
          "This order is not a COD order",
      });
    }

    // -----------------------------------------------
    // Already paid
    // -----------------------------------------------

    if (
      order.paymentStatus === "paid"
    ) {
      return res.status(200).json({
        success: true,
        message:
          "Payment already completed",

        data: order,
      });
    }

    // -----------------------------------------------
    // Capture payment
    // -----------------------------------------------

    order.paymentStatus = "paid";

    order.paymentId =
      paymentId || null;

    if (
      order.orderStatus === "confirmed"
    ) {
      order.orderStatus =
        "delivered";
    }

    await order.save();

    return res.status(200).json({
      success: true,

      message:
        "COD payment captured successfully",

      data: order,
    });

  } catch (error) {
    console.error(
      "Capture COD payment error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Error while capturing payment",

      error:
        error.message,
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
    } = req.body;

    // -----------------------------------------------
    // Validate user
    // -----------------------------------------------

    if (
      !userId ||
      !isValidObjectId(userId)
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Valid user ID is required",
      });
    }

    // -----------------------------------------------
    // Validate address
    // -----------------------------------------------

    const addressError =
      validateAddress(addressInfo);

    if (addressError) {
      return res.status(400).json({
        success: false,

        message: addressError,
      });
    }

    // -----------------------------------------------
    // Validate cart
    // -----------------------------------------------

    const validatedOrder =
      await buildValidatedOrderItems(
        cartItems
      );

    // =================================================
    // IMPORTANT
    //
    // Product prices are already NPR.
    //
    // Example:
    //
    // price = 3999
    // quantity = 2
    //
    // total = 7998 NPR
    //
    // DO NOT convert USD -> NPR.
    // =================================================

    const totalAmountNpr =
      Number(
        validatedOrder.totalAmount
      );

    if (
      !Number.isFinite(
        totalAmountNpr
      ) ||
      totalAmountNpr <= 0
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Invalid order amount",
      });
    }

    // -----------------------------------------------
    // Frontend URL
    // -----------------------------------------------

    const frontendUrl =
      process.env.FRONTEND_URL;

    if (!frontendUrl) {
      return res.status(500).json({
        success: false,

        message:
          "FRONTEND_URL is not configured",
      });
    }

    // -----------------------------------------------
    // Transaction UUID
    // -----------------------------------------------

    const transactionUuid =
      `${Date.now()}-${crypto
        .randomBytes(8)
        .toString("hex")}`;

    // -----------------------------------------------
    // Create pending order
    // -----------------------------------------------

    const order = new Order({
      userId,

      cartItems:
        validatedOrder.cartItems,

      addressInfo: {
        address:
          addressInfo.address.trim(),

        city:
          addressInfo.city.trim(),

        phone:
          addressInfo.phone.trim(),

        pincode:
          addressInfo.pincode.trim(),

        notes:
          addressInfo.notes?.trim() || "",
      },

      orderStatus: "pending",

      paymentMethod: "esewa",

      paymentStatus: "pending",

      // NPR
      totalAmount:
        totalAmountNpr,

      // NPR
      totalAmountNpr:
        totalAmountNpr,

      transactionId:
        transactionUuid,

      orderDate: new Date(),
    });

    await order.save();

    // -----------------------------------------------
    // eSewa URLs
    // -----------------------------------------------

    const successUrl =
      `${frontendUrl}/shop/esewa-return`;

    const failureUrl =
      `${frontendUrl}/shop/esewa-cancel`;

    // -----------------------------------------------
    // Build eSewa payment
    // -----------------------------------------------

    const payment =
      buildEsewaPayment({
        amount:
          totalAmountNpr,

        taxAmount: 0,

        totalAmount:
          totalAmountNpr,

        transactionUuid,

        successUrl,

        failureUrl,
      });

    return res.status(201).json({
      success: true,

      gatewayUrl:
        payment.gatewayUrl,

      fields:
        payment.fields,

      orderId:
        order._id,

      transactionUuid,

      totalAmountNpr,
    });

  } catch (error) {
    console.error(
      "eSewa create order error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        error.message ||
        "Error while creating eSewa payment",
    });
  }
};

// =====================================================
// ESEWA - VERIFY PAYMENT
// =====================================================

const verifyEsewaPayment = async (
  req,
  res
) => {
  try {
    const {
      data,
      orderId,
    } = req.body;

    // -----------------------------------------------
    // Validate callback data
    // -----------------------------------------------

    if (!data) {
      return res.status(400).json({
        success: false,

        message:
          "Missing eSewa callback data",
      });
    }

    // -----------------------------------------------
    // Validate order ID
    // -----------------------------------------------

    if (
      !orderId ||
      !isValidObjectId(orderId)
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Valid order ID is required",
      });
    }

    // -----------------------------------------------
    // Verify eSewa callback
    // -----------------------------------------------

    let payload;

    try {
      payload =
        verifyEsewaCallback(data);

    } catch (error) {
      console.error(
        "eSewa callback verification error:",
        error
      );

      return res.status(400).json({
        success: false,

        message:
          "Payment verification failed",
      });
    }

    // -----------------------------------------------
    // Find order
    // -----------------------------------------------

    const order =
      await Order.findById(orderId);

    if (!order) {
      return res.status(404).json({
        success: false,

        message:
          "Order not found",
      });
    }

    // -----------------------------------------------
    // Check payment method
    // -----------------------------------------------

    if (
      order.paymentMethod !==
      "esewa"
    ) {
      return res.status(400).json({
        success: false,

        message:
          "This is not an eSewa order",
      });
    }

    // -----------------------------------------------
    // Already paid
    // -----------------------------------------------

    if (
      order.paymentStatus ===
      "paid"
    ) {
      return res.status(200).json({
        success: true,

        message:
          "Payment already verified",

        data: order,
      });
    }

    // =================================================
    // VERIFY TRANSACTION UUID
    // =================================================

    if (
      payload.transaction_uuid !==
      order.transactionId
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Transaction ID does not match",
      });
    }

    // =================================================
    // VERIFY PRODUCT CODE
    // =================================================

    if (
      payload.product_code &&
      payload.product_code !==
        process.env.ESEWA_PRODUCT_CODE
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Invalid eSewa product code",
      });
    }

    // =================================================
    // VERIFY NPR AMOUNT
    // =================================================

    const expectedNprAmount =
      Number(
        order.totalAmountNpr ||
        order.totalAmount ||
        0
      );

    const callbackAmount =
      Number(
        payload.total_amount
      );

    if (
      !Number.isFinite(
        callbackAmount
      ) ||
      Math.abs(
        callbackAmount -
        expectedNprAmount
      ) > 0.01
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Payment amount does not match",
      });
    }

    // =================================================
    // CHECK PAYMENT STATUS WITH ESEWA
    // =================================================

    const statusResult =
      await checkEsewaStatus({
        transactionUuid:
          order.transactionId,

        totalAmount:
          expectedNprAmount.toFixed(2),
      });

    // =================================================
    // PAYMENT FAILED
    // =================================================

    if (
      statusResult.status !==
      "COMPLETE"
    ) {
      order.paymentStatus =
        "failed";

      order.orderStatus =
        "cancelled";

      order.paymentResponse =
        statusResult;

      await order.save();

      return res.status(400).json({
        success: false,

        message:
          `Payment not completed: ${statusResult.status}`,
      });
    }

    // =================================================
    // REDUCE STOCK
    // =================================================

    for (
      const item of order.cartItems
    ) {
      const product =
        await Product.findOneAndUpdate(
          {
            _id: item.productId,

            totalStock: {
              $gte:
                item.quantity,
            },
          },

          {
            $inc: {
              totalStock:
                -item.quantity,
            },
          },

          {
            new: true,
          }
        );

      if (!product) {
        order.paymentStatus =
          "paid";

        order.orderStatus =
          "pending";

        order.paymentResponse = {
          ...payload,

          stockError:
            `Not enough stock for ${item.title}`,
        };

        await order.save();

        return res.status(400).json({
          success: false,

          message:
            `Not enough stock for ${item.title}`,
        });
      }
    }

    // =================================================
    // SUCCESS
    // =================================================

    order.paymentStatus =
      "paid";

    order.orderStatus =
      "confirmed";

    // NPR
    order.totalAmountNpr =
      expectedNprAmount;

    // NPR
    order.totalAmount =
      expectedNprAmount;

    order.paymentId =
      payload.transaction_code ||
      payload.transaction_uuid;

    order.paymentResponse =
      payload;

    await order.save();

    // -----------------------------------------------
    // Clear cart
    // -----------------------------------------------

    await Cart.findOneAndUpdate(
      {
        userId:
          order.userId,
      },

      {
        $set: {
          items: [],
        },
      }
    );

    return res.status(200).json({
      success: true,

      message:
        "eSewa payment successful",

      data:
        order,
    });

  } catch (error) {
    console.error(
      "eSewa verification error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Error while verifying eSewa payment",

      error:
        error.message,
    });
  }
};

// =====================================================
// GET ALL ORDERS BY USER
// =====================================================

const getAllOrdersByUser = async (
  req,
  res
) => {
  try {
    const {
      userId,
    } = req.params;

    if (
      !userId ||
      !isValidObjectId(userId)
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Valid user ID is required",
      });
    }

    const orders =
      await Order.find({
        userId,
      })
        .sort({
          orderDate: -1,
        })
        .lean();

    return res.status(200).json({
      success: true,

      data:
        orders,
    });

  } catch (error) {
    console.error(
      "Get user orders error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Error while getting orders",

      error:
        error.message,
    });
  }
};

// =====================================================
// GET ORDER DETAILS
// =====================================================

const getOrderDetails = async (
  req,
  res
) => {
  try {
    const {
      id,
    } = req.params;

    if (
      !id ||
      !isValidObjectId(id)
    ) {
      return res.status(400).json({
        success: false,

        message:
          "Valid order ID is required",
      });
    }

    const order =
      await Order.findById(id)
        .lean();

    if (!order) {
      return res.status(404).json({
        success: false,

        message:
          "Order not found",
      });
    }

    return res.status(200).json({
      success: true,

      data:
        order,
    });

  } catch (error) {
    console.error(
      "Get order details error:",
      error
    );

    return res.status(500).json({
      success: false,

      message:
        "Error while getting order details",

      error:
        error.message,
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