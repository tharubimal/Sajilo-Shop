import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

// ======================================================
// INITIAL STATE
// ======================================================

const initialState = {
  esewaPaymentData: null,

  isLoading: false,

  error: null,

  orderId: null,

  orderList: [],

  orderDetails: null,
};

// ======================================================
// CREATE COD ORDER
// ======================================================

export const createOrder = createAsyncThunk(
  "order/createOrder",

  async (orderData, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/shop/order/create",
        {
          ...orderData,

          // Payment method is controlled by this
          // specific frontend action.
          paymentMethod: "cod",

          // New COD order starts as pending.
          paymentStatus: "pending",
        },
        {
          withCredentials: true,
        }
      );

      return response.data;
    } catch (error) {
      console.error(
        "Create COD order error:",
        error
      );

      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Failed to create COD order",
        }
      );
    }
  }
);

// ======================================================
// CREATE ESEWA ORDER
// ======================================================

export const createEsewaOrder = createAsyncThunk(
  "order/createEsewaOrder",

  async (orderData, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/shop/order/create-esewa",
        {
          ...orderData,

          // Explicitly tell backend that this
          // order uses eSewa.
          paymentMethod: "esewa",

          paymentStatus: "pending",
        },
        {
          withCredentials: true,
        }
      );

      return response.data;
    } catch (error) {
      console.error(
        "Create eSewa order error:",
        error
      );

      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Failed to create eSewa payment",
        }
      );
    }
  }
);

// ======================================================
// VERIFY ESEWA PAYMENT
// ======================================================

export const verifyEsewaPayment = createAsyncThunk(
  "order/verifyEsewaPayment",

  async (
    { data, orderId },
    { rejectWithValue }
  ) => {
    try {
      if (!data || !orderId) {
        return rejectWithValue({
          success: false,
          message:
            "Payment verification data is missing",
        });
      }

      const response = await axios.post(
        "http://localhost:5000/api/shop/order/verify-esewa",
        {
          data,
          orderId,
        },
        {
          withCredentials: true,
        }
      );

      return response.data;
    } catch (error) {
      console.error(
        "eSewa verification error:",
        error
      );

      return rejectWithValue(
        error.response?.data || {
          success: false,
          message:
            "eSewa payment verification failed",
        }
      );
    }
  }
);

// ======================================================
// GET USER ORDERS
// ======================================================

export const getAllOrdersByUserId =
  createAsyncThunk(
    "order/getAllOrdersByUserId",

    async (
      userId,
      { rejectWithValue }
    ) => {
      try {
        if (!userId) {
          return rejectWithValue({
            success: false,
            message:
              "User ID is required",
          });
        }

        const response = await axios.get(
          `http://localhost:5000/api/shop/order/list/${userId}`,
          {
            withCredentials: true,
          }
        );

        return response.data;
      } catch (error) {
        console.error(
          "Get user orders error:",
          error
        );

        return rejectWithValue(
          error.response?.data || {
            success: false,
            message:
              "Failed to fetch orders",
          }
        );
      }
    }
  );

// ======================================================
// GET ORDER DETAILS
// ======================================================

export const getOrderDetails =
  createAsyncThunk(
    "order/getOrderDetails",

    async (
      orderId,
      { rejectWithValue }
    ) => {
      try {
        if (!orderId) {
          return rejectWithValue({
            success: false,
            message:
              "Order ID is required",
          });
        }

        const response = await axios.get(
          `http://localhost:5000/api/shop/order/details/${orderId}`,
          {
            withCredentials: true,
          }
        );

        return response.data;
      } catch (error) {
        console.error(
          "Get order details error:",
          error
        );

        return rejectWithValue(
          error.response?.data || {
            success: false,
            message:
              "Failed to fetch order details",
          }
        );
      }
    }
  );

// ======================================================
// ORDER SLICE
// ======================================================

const shoppingOrderSlice =
  createSlice({
    name: "shoppingOrder",

    initialState,

    reducers: {
      // ------------------------------------------
      // Clear order details
      // ------------------------------------------

      resetOrderDetails: (state) => {
        state.orderDetails = null;
      },

      // ------------------------------------------
      // Clear current order/payment state
      // ------------------------------------------

      resetOrderState: (state) => {
        state.esewaPaymentData = null;
        state.orderId = null;
        state.isLoading = false;
        state.error = null;

        sessionStorage.removeItem(
          "currentOrderId"
        );
      },

      // ------------------------------------------
      // Clear only eSewa data
      // ------------------------------------------

      clearEsewaPaymentData: (state) => {
        state.esewaPaymentData = null;
      },

      // ------------------------------------------
      // Clear error
      // ------------------------------------------

      clearOrderError: (state) => {
        state.error = null;
      },
    },

    extraReducers: (builder) => {
      builder

        // ==================================================
        // CREATE COD ORDER
        // ==================================================

        .addCase(
          createOrder.pending,
          (state) => {
            state.isLoading = true;
            state.error = null;
          }
        )

        .addCase(
          createOrder.fulfilled,
          (state, action) => {
            state.isLoading = false;

            if (
              action.payload?.success
            ) {
              state.orderId =
                action.payload.orderId;

              state.error = null;

              sessionStorage.setItem(
                "currentOrderId",
                JSON.stringify(
                  action.payload.orderId
                )
              );
            } else {
              state.error =
                action.payload?.message ||
                "Failed to create order";
            }
          }
        )

        .addCase(
          createOrder.rejected,
          (state, action) => {
            state.isLoading = false;

            state.orderId = null;

            state.error =
              action.payload?.message ||
              "Failed to create COD order";
          }
        )

        // ==================================================
        // CREATE ESEWA ORDER
        // ==================================================

        .addCase(
          createEsewaOrder.pending,
          (state) => {
            state.isLoading = true;

            state.error = null;

            state.esewaPaymentData =
              null;
          }
        )

        .addCase(
          createEsewaOrder.fulfilled,
          (state, action) => {
            state.isLoading = false;

            if (
              action.payload?.success
            ) {
              state.esewaPaymentData =
                action.payload;

              state.orderId =
                action.payload.orderId;

              state.error = null;

              sessionStorage.setItem(
                "currentOrderId",
                JSON.stringify(
                  action.payload.orderId
                )
              );
            } else {
              state.esewaPaymentData =
                null;

              state.error =
                action.payload?.message ||
                "Failed to create eSewa payment";
            }
          }
        )

        .addCase(
          createEsewaOrder.rejected,
          (state, action) => {
            state.isLoading = false;

            state.esewaPaymentData =
              null;

            state.orderId = null;

            state.error =
              action.payload?.message ||
              "Failed to create eSewa payment";
          }
        )

        // ==================================================
        // VERIFY ESEWA PAYMENT
        // ==================================================

        .addCase(
          verifyEsewaPayment.pending,
          (state) => {
            state.isLoading = true;

            state.error = null;
          }
        )

        .addCase(
          verifyEsewaPayment.fulfilled,
          (state, action) => {
            state.isLoading = false;

            if (
              action.payload?.success
            ) {
              // Payment successfully verified
              // by backend.
              state.esewaPaymentData =
                null;

              state.error = null;
            } else {
              state.error =
                action.payload?.message ||
                "Payment verification failed";
            }
          }
        )

        .addCase(
          verifyEsewaPayment.rejected,
          (state, action) => {
            state.isLoading = false;

            state.error =
              action.payload?.message ||
              "eSewa payment verification failed";
          }
        )

        // ==================================================
        // GET USER ORDERS
        // ==================================================

        .addCase(
          getAllOrdersByUserId.pending,
          (state) => {
            state.isLoading = true;

            state.error = null;
          }
        )

        .addCase(
          getAllOrdersByUserId.fulfilled,
          (state, action) => {
            state.isLoading = false;

            state.orderList =
              action.payload?.data ||
              [];

            state.error = null;
          }
        )

        .addCase(
          getAllOrdersByUserId.rejected,
          (state, action) => {
            state.isLoading = false;

            state.orderList = [];

            state.error =
              action.payload?.message ||
              "Failed to fetch orders";
          }
        )

        // ==================================================
        // GET ORDER DETAILS
        // ==================================================

        .addCase(
          getOrderDetails.pending,
          (state) => {
            state.isLoading = true;

            state.error = null;
          }
        )

        .addCase(
          getOrderDetails.fulfilled,
          (state, action) => {
            state.isLoading = false;

            state.orderDetails =
              action.payload?.data ||
              null;

            state.error = null;
          }
        )

        .addCase(
          getOrderDetails.rejected,
          (state, action) => {
            state.isLoading = false;

            state.orderDetails = null;

            state.error =
              action.payload?.message ||
              "Failed to fetch order details";
          }
        );
    },
  });

// ======================================================
// ACTIONS
// ======================================================

export const {
  resetOrderDetails,
  resetOrderState,
  clearEsewaPaymentData,
  clearOrderError,
} = shoppingOrderSlice.actions;

// ======================================================
// REDUCER
// ======================================================

export default shoppingOrderSlice.reducer;

