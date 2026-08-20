import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axios from "axios";

const initialState = {
  isLoading: false,
  productList: [],
  productDetails: null,
};

// ======================================================
// FETCH ALL PRODUCTS
// Filter + Search + Sort
// ======================================================

export const fetchAllFilteredProducts = createAsyncThunk(
  "/products/fetchAllProducts",

  async (
    {
      filterParams = {},
      sortParams = "price-lowtohigh",
      searchParams = "",
    },
    { rejectWithValue }
  ) => {
    try {
      const queryParams = new URLSearchParams();

      // ==================================================
      // CATEGORY / BRAND FILTERS
      // ==================================================

      Object.entries(filterParams).forEach(
        ([key, value]) => {
          if (
            Array.isArray(value) &&
            value.length > 0
          ) {
            queryParams.append(
              key,
              value.join(",")
            );
          }
        }
      );

      // ==================================================
      // SEARCH
      // ==================================================

      if (
        typeof searchParams === "string" &&
        searchParams.trim().length > 0
      ) {
        queryParams.append(
          "search",
          searchParams.trim()
        );
      }

      // ==================================================
      // SORT
      // ==================================================

      if (sortParams) {
        queryParams.append(
          "sortBy",
          sortParams
        );
      }

      // ==================================================
      // API REQUEST
      // ==================================================

      const result = await axios.get(
        `http://localhost:5000/api/shop/products/get?${queryParams.toString()}`
      );

      return result.data;
    } catch (error) {
      console.error(
        "Error fetching products:",
        error
      );

      return rejectWithValue(
        error.response?.data || {
          success: false,
          message: "Failed to fetch products",
        }
      );
    }
  }
);

// ======================================================
// FETCH PRODUCT DETAILS
// ======================================================

export const fetchProductDetails =
  createAsyncThunk(
    "/products/fetchProductDetails",

    async (
      id,
      { rejectWithValue }
    ) => {
      try {
        const result = await axios.get(
          `http://localhost:5000/api/shop/products/get/${id}`
        );

        return result.data;
      } catch (error) {
        console.error(
          "Error fetching product details:",
          error
        );

        return rejectWithValue(
          error.response?.data || {
            success: false,
            message:
              "Failed to fetch product details",
          }
        );
      }
    }
  );

// ======================================================
// PRODUCT SLICE
// ======================================================

const shoppingProductSlice =
  createSlice({
    name: "shoppingProducts",

    initialState,

    reducers: {
      // ================================================
      // CLEAR PRODUCT DETAILS
      // ================================================

      setProductDetails: (
        state
      ) => {
        state.productDetails = null;
      },

      // ================================================
      // CLEAR PRODUCT LIST
      // ================================================

      clearProductList: (
        state
      ) => {
        state.productList = [];
      },
    },

    extraReducers: (
      builder
    ) => {
      // ==================================================
      // FETCH ALL PRODUCTS
      // ==================================================

      builder
        .addCase(
          fetchAllFilteredProducts.pending,
          (state) => {
            state.isLoading = true;
          }
        )

        .addCase(
          fetchAllFilteredProducts.fulfilled,
          (
            state,
            action
          ) => {
            state.isLoading = false;

            if (
              action.payload?.success
            ) {
              state.productList =
                action.payload?.data ||
                [];
            } else {
              state.productList = [];
            }
          }
        )

        .addCase(
          fetchAllFilteredProducts.rejected,
          (
            state,
            action
          ) => {
            state.isLoading = false;
            state.productList = [];

            console.error(
              "Product fetch failed:",
              action.payload
            );
          }
        );

      // ==================================================
      // FETCH PRODUCT DETAILS
      // ==================================================

      builder
        .addCase(
          fetchProductDetails.pending,
          (state) => {
            state.isLoading = true;
          }
        )

        .addCase(
          fetchProductDetails.fulfilled,
          (
            state,
            action
          ) => {
            state.isLoading = false;

            if (
              action.payload?.success
            ) {
              state.productDetails =
                action.payload?.data ||
                null;
            } else {
              state.productDetails =
                null;
            }
          }
        )

        .addCase(
          fetchProductDetails.rejected,
          (
            state,
            action
          ) => {
            state.isLoading = false;
            state.productDetails = null;

            console.error(
              "Product details fetch failed:",
              action.payload
            );
          }
        );
    },
  });

// ======================================================
// ACTIONS
// ======================================================

export const {
  setProductDetails,
  clearProductList,
} =
  shoppingProductSlice.actions;

// ======================================================
// REDUCER
// ======================================================

export default shoppingProductSlice.reducer;