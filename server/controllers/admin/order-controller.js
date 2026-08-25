const Order = require("../../models/Order");

// =====================================================
// GET ALL ORDERS FOR ADMIN
// =====================================================

const getAllOrdersOfAllUsers = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("userId", "userName email")
      .sort({ orderDate: -1 })
      .lean();

    if (!orders.length) {
      return res.status(404).json({
        success: false,
        message: "No orders found!",
      });
    }

    return res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (error) {
    console.error("Get all admin orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Some error occurred!",
      error: error.message,
    });
  }
};

// =====================================================
// GET ORDER DETAILS FOR ADMIN
// =====================================================

const getOrderDetailsForAdmin = async (req, res) => {
  try {
    const { id } = req.params;

    // -----------------------------------------------
    // Validate ID
    // -----------------------------------------------

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required!",
      });
    }

    // -----------------------------------------------
    // Find order
    // -----------------------------------------------

    const order = await Order.findById(id)
      .populate("userId", "userName email")
      .lean();

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found!",
      });
    }

    // -----------------------------------------------
    // Return order
    // -----------------------------------------------

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Get admin order details error:", error);

    return res.status(500).json({
      success: false,
      message: "Some error occurred!",
      error: error.message,
    });
  }
};

// =====================================================
// UPDATE ORDER STATUS
// =====================================================

const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus } = req.body;

    // -----------------------------------------------
    // Validate Order ID
    // -----------------------------------------------

    if (!id) {
      return res.status(400).json({
        success: false,
        message: "Order ID is required!",
      });
    }

    // -----------------------------------------------
    // Allowed statuses
    // -----------------------------------------------

    const allowedStatuses = [
      "pending",
      "confirmed",
      "processing",
      "shipped",
      "delivered",
      "cancelled",
      "rejected",
    ];

    // -----------------------------------------------
    // Validate status
    // -----------------------------------------------

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status!",
      });
    }

    // -----------------------------------------------
    // Find order
    // -----------------------------------------------

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found!",
      });
    }

    // -----------------------------------------------
    // Update order status
    // -----------------------------------------------

    order.orderStatus = orderStatus;

    // =================================================
    // PAYMENT STATUS LOGIC
    // =================================================
    //
    // Once admin confirms the order, payment is
    // considered paid.
    //
    // This applies to:
    // - COD
    // - eSewa
    //
    // confirmed  -> paid
    // processing -> paid
    // shipped    -> paid
    // delivered  -> paid
    //
    // pending    -> remains pending
    // cancelled  -> remains unchanged
    // rejected   -> remains unchanged
    // =================================================

    if (
      orderStatus === "confirmed" ||
      orderStatus === "processing" ||
      orderStatus === "shipped" ||
      orderStatus === "delivered"
    ) {
      order.paymentStatus = "paid";
    }

    // -----------------------------------------------
    // SAVE ORDER
    // -----------------------------------------------

    await order.save();

    // -----------------------------------------------
    // Return updated order
    // -----------------------------------------------

    return res.status(200).json({
      success: true,
      message:
        "Order status and payment status updated successfully!",
      data: order,
    });
  } catch (error) {
    console.error("Update order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Some error occurred!",
      error: error.message,
    });
  }
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  getAllOrdersOfAllUsers,
  getOrderDetailsForAdmin,
  updateOrderStatus,
};