import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";

// ======================================================
// INITIAL STATE
// ======================================================

const initialState = {
  isLoading: false,
  reviews: [],
};

// ======================================================
// ADD REVIEW
// ======================================================

export const addReview = createAsyncThunk(
  "/review/addReview",
  async (formData, { rejectWithValue }) => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/shop/review/add",
        formData,
        {
          withCredentials: true,
        }
      );

      return response.data;
    } catch (error) {
      console.error(
        "Error adding review:",
        error
      );

      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Unable to add review",
        }
      );
    }
  }
);

// ======================================================
// GET REVIEWS
// ======================================================

export const getReviews = createAsyncThunk(
  "/review/getReviews",
  async (productId, { rejectWithValue }) => {
    try {
      const response = await axios.get(
        `http://localhost:5000/api/shop/review/${productId}`,
        {
          withCredentials: true,
        }
      );

      return response.data;
    } catch (error) {
      console.error(
        "Error fetching reviews:",
        error
      );

      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Unable to fetch reviews",
        }
      );
    }
  }
);

// ======================================================
// REVIEW SLICE
// ======================================================

const reviewSlice = createSlice({
  name: "shopReview",

  initialState,

  reducers: {
    clearReviews: (state) => {
      state.reviews = [];
      state.isLoading = false;
    },
  },

  extraReducers: (builder) => {
    builder

      // ==================================================
      // GET REVIEWS - PENDING
      // ==================================================

      .addCase(
        getReviews.pending,
        (state) => {
          state.isLoading = true;
        }
      )

      // ==================================================
      // GET REVIEWS - SUCCESS
      // ==================================================

      .addCase(
        getReviews.fulfilled,
        (state, action) => {
          state.isLoading = false;

          state.reviews =
            action.payload?.success
              ? action.payload?.data || []
              : [];
        }
      )

      // ==================================================
      // GET REVIEWS - FAILED
      // ==================================================

      .addCase(
        getReviews.rejected,
        (state) => {
          state.isLoading = false;
          state.reviews = [];
        }
      )

      // ==================================================
      // ADD REVIEW - PENDING
      // ==================================================

      .addCase(
        addReview.pending,
        (state) => {
          state.isLoading = true;
        }
      )

      // ==================================================
      // ADD REVIEW - SUCCESS
      // ==================================================

      .addCase(
        addReview.fulfilled,
        (state) => {
          state.isLoading = false;
        }
      )

      // ==================================================
      // ADD REVIEW - FAILED
      // ==================================================

      .addCase(
        addReview.rejected,
        (state) => {
          state.isLoading = false;
        }
      );
  },
});

// ======================================================
// ACTIONS
// ======================================================

export const {
  clearReviews,
} = reviewSlice.actions;

// ======================================================
// REDUCER
// ======================================================

export default reviewSlice.reducer;