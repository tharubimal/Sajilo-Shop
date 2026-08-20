const Order = require("../../models/Order");
const Product = require("../../models/Product");
const ProductReview = require("../../models/Review");

// ======================================================
// ADD PRODUCT REVIEW
// ======================================================

const addProductReview = async (req, res) => {
  try {
    const {
      productId,
      userId,
      userName,
      reviewMessage,
      reviewValue,
    } = req.body;

    // --------------------------------------------------
    // Validate required fields
    // --------------------------------------------------

    if (
      !productId ||
      !userId ||
      !reviewMessage ||
      reviewValue === undefined ||
      reviewValue === null
    ) {
      return res.status(400).json({
        success: false,
        message: "All review fields are required.",
      });
    }

    // --------------------------------------------------
    // Validate rating
    // --------------------------------------------------

    const rating = Number(reviewValue);

    if (
      Number.isNaN(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5.",
      });
    }

    // --------------------------------------------------
    // Validate review message
    // --------------------------------------------------

    if (!reviewMessage.trim()) {
      return res.status(400).json({
        success: false,
        message: "Review message cannot be empty.",
      });
    }

    // --------------------------------------------------
    // Check whether user purchased the product
    // --------------------------------------------------

    const order = await Order.findOne({
      userId,
      cartItems: {
        $elemMatch: {
          productId,
        },
      },
      orderStatus: {
        $in: ["confirmed", "delivered"],
      },
    });

    if (!order) {
      return res.status(403).json({
        success: false,
        message:
          "You need to purchase this product before reviewing it.",
      });
    }

    // --------------------------------------------------
    // Check existing review
    // --------------------------------------------------

    const existingReview =
      await ProductReview.findOne({
        productId,
        userId,
      });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message:
          "You already reviewed this product!",
      });
    }

    // --------------------------------------------------
    // Create review
    // --------------------------------------------------

    const newReview = new ProductReview({
      productId,
      userId,
      userName,
      reviewMessage: reviewMessage.trim(),
      reviewValue: rating,
    });

    await newReview.save();

    // --------------------------------------------------
    // Calculate average rating
    // --------------------------------------------------

    const reviews =
      await ProductReview.find({
        productId,
      });

    const totalReviewsLength =
      reviews.length;

    const averageReview =
      totalReviewsLength > 0
        ? reviews.reduce(
            (sum, reviewItem) =>
              sum +
              Number(
                reviewItem.reviewValue || 0
              ),
            0
          ) / totalReviewsLength
        : 0;

    // Round to 2 decimal places
    const roundedAverageReview =
      Math.round(
        averageReview * 100
      ) / 100;

    // --------------------------------------------------
    // Update product average rating
    // --------------------------------------------------

    await Product.findByIdAndUpdate(
      productId,
      {
        averageReview:
          roundedAverageReview,
      }
    );

    // --------------------------------------------------
    // Response
    // --------------------------------------------------

    res.status(201).json({
      success: true,
      message: "Review added successfully.",
      data: newReview,
      averageReview:
        roundedAverageReview,
    });
  } catch (error) {
    console.error(
      "Error adding product review:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Something went wrong while adding the review.",
    });
  }
};

// ======================================================
// GET PRODUCT REVIEWS
// ======================================================

const getProductReviews = async (
  req,
  res
) => {
  try {
    const { productId } = req.params;

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Product ID is required.",
      });
    }

    const reviews =
      await ProductReview.find({
        productId,
      }).sort({
        createdAt: -1,
      });

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews,
    });
  } catch (error) {
    console.error(
      "Error fetching product reviews:",
      error
    );

    res.status(500).json({
      success: false,
      message:
        "Something went wrong while fetching reviews.",
    });
  }
};

// ======================================================
// EXPORT
// ======================================================

module.exports = {
  addProductReview,
  getProductReviews,
};