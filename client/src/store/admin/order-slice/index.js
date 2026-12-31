import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  orderList: [],
  orderDetails: null,
  isLoading: false,
  error: null,
};

// ======================================================
// GET ALL ORDERS FOR ADMIN
// ======================================================

export const getAllOrdersForAdmin = createAsyncThunk(
  "adminOrder/getAllOrdersForAdmin",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        "http://localhost:5000/api/admin/orders/get"
      );

      console.log("ADMIN ORDERS RESPONSE:", response.data);

      return response.data;
    } catch (error) {
      console.error(
        "GET ADMIN ORDERS ERROR:",
        error.response?.data || error.message
      );

      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to fetch orders"
      );
    }
  }
);

// ======================================================
// GET ORDER DETAILS
// ======================================================

export const getOrderDetailsForAdmin = createAsyncThunk(
  "adminOrder/getOrderDetailsForAdmin",
  async (id, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/admin/orders/details/${id}`
      );

      return response.data;
    } catch (error) {
      console.error(
        "GET ORDER DETAILS ERROR:",
        error.response?.data || error.message
      );

      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to fetch order details"
      );
    }
  }
);

// ======================================================
// UPDATE ORDER STATUS
// ======================================================

export const updateOrderStatus = createAsyncThunk(
  "adminOrder/updateOrderStatus",
  async ({ id, orderStatus }, { rejectWithValue }) => {
    try {
      const response = await axios.put(
        `http://localhost:5000/api/admin/orders/update/${id}`,
        {
          orderStatus,
        }
      );

      return response.data;
    } catch (error) {
      console.error(
        "UPDATE ORDER STATUS ERROR:",
        error.response?.data || error.message
      );

      return rejectWithValue(
        error.response?.data?.message ||
          "Failed to update order status"
      );
    }
  }
);

// ======================================================
// SLICE
// ======================================================

const adminOrderSlice = createSlice({
  name: "adminOrder",
  initialState,

  reducers: {
    resetOrderDetails: (state) => {
      state.orderDetails = null;
    },
  },

  extraReducers: (builder) => {
    builder

      // ================================================
      // GET ALL ORDERS
      // ================================================

      .addCase(
        getAllOrdersForAdmin.pending,
        (state) => {
          state.isLoading = true;
          state.error = null;
        }
      )

      .addCase(
        getAllOrdersForAdmin.fulfilled,
        (state, action) => {
          state.isLoading = false;

          state.orderList =
            action.payload?.data || [];

          console.log(
            "ORDER LIST:",
            state.orderList
          );
        }
      )

      .addCase(
        getAllOrdersForAdmin.rejected,
        (state, action) => {
          state.isLoading = false;
          state.orderList = [];

          state.error =
            action.payload ||
            "Failed to fetch orders";
        }
      )

      // ================================================
      // GET ORDER DETAILS
      // ================================================

      .addCase(
        getOrderDetailsForAdmin.pending,
        (state) => {
          state.isLoading = true;
        }
      )

      .addCase(
        getOrderDetailsForAdmin.fulfilled,
        (state, action) => {
          state.isLoading = false;

          state.orderDetails =
            action.payload?.data || null;
        }
      )

      .addCase(
        getOrderDetailsForAdmin.rejected,
        (state, action) => {
          state.isLoading = false;
          state.orderDetails = null;

          state.error =
            action.payload ||
            "Failed to fetch order details";
        }
      )

      // ================================================
      // UPDATE ORDER STATUS
      // ================================================

      .addCase(
        updateOrderStatus.fulfilled,
        (state, action) => {
          state.isLoading = false;

          const updatedOrder =
            action.payload?.data;

          if (updatedOrder?._id) {
            const index =
              state.orderList.findIndex(
                (order) =>
                  order._id === updatedOrder._id
              );

            if (index !== -1) {
              state.orderList[index] =
                updatedOrder;
            }
          }
        }
      )

      .addCase(
        updateOrderStatus.rejected,
        (state, action) => {
          state.isLoading = false;

          state.error =
            action.payload ||
            "Failed to update order";
        }
      );
  },
});

export const {
  resetOrderDetails,
} = adminOrderSlice.actions;

export default adminOrderSlice.reducer;