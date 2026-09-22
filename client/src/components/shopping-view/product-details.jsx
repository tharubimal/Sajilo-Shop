import { Avatar, AvatarFallback } from "../ui/avatar";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../ui/dialog";
import { Separator } from "../ui/separator";
import { Input } from "../ui/input";
import { useDispatch, useSelector } from "react-redux";

import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";

import { useToast } from "../ui/use-toast";

import { setProductDetails } from "@/store/shop/products-slice";

import { Label } from "../ui/label";

import StarRatingComponent from "../common/star-rating";

import { useEffect, useState } from "react";

import { addReview, getReviews } from "@/store/shop/review-slice";

const FALLBACK_IMAGE =
  "https://placehold.co/600x750/e2e8f0/334155?text=Product+Image";

function ProductDetailsDialog({ open, setOpen, productDetails }) {
  const [reviewMsg, setReviewMsg] = useState("");
  const [rating, setRating] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");

  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);

  const { cartItems } = useSelector((state) => state.shopCart);

  const { reviews } = useSelector((state) => state.shopReview);

  const { toast } = useToast();

  const sizes = productDetails?.sizes?.length
    ? productDetails.sizes
    : productDetails?.size
      ? [productDetails.size]
      : [];
  const colors = productDetails?.colors?.length
    ? productDetails.colors
    : productDetails?.color
      ? [productDetails.color]
      : [];
  const variants = Array.isArray(productDetails?.variants)
    ? productDetails.variants
    : [];
  const hasVariants = variants.length > 0;

  const getOptionStock = (stockMap, option) => {
    if (stockMap instanceof Map && stockMap.has(option)) {
      return Number(stockMap.get(option)) || 0;
    }

    if (stockMap instanceof Map) {
      return 0;
    }

    if (stockMap && Object.prototype.hasOwnProperty.call(stockMap, option)) {
      return Number(stockMap[option]) || 0;
    }

    if (stockMap && Object.keys(stockMap).length > 0) {
      return 0;
    }

    return Number(productDetails?.totalStock) || 0;
  };

  const getVariantStock = (size, color) => {
    const variant = variants.find(
      (item) => item.size === size && item.color === color,
    );
    return Number(variant?.stock) || 0;
  };

  const getFallbackVariantStock = (size, color) => {
    const sizeIndex = sizes.indexOf(size);
    const colorIndex = colors.indexOf(color);

    if (sizeIndex < 0 || colorIndex < 0) return 0;
    if (colorIndex % sizes.length !== sizeIndex) return 0;

    return Math.min(
      getOptionStock(productDetails?.sizeStock, size),
      getOptionStock(productDetails?.colorStock, color),
    );
  };

  const getSizeStock = (size) => {
    if (hasVariants) {
      return variants
        .filter((variant) => !selectedColor || variant.color === selectedColor)
        .filter((variant) => variant.size === size)
        .reduce((stock, variant) => stock + Number(variant.stock || 0), 0);
    }

    if (selectedColor) {
      return getFallbackVariantStock(size, selectedColor);
    }

    return getOptionStock(productDetails?.sizeStock, size);
  };

  const getColorStock = (color) => {
    if (hasVariants) {
      return variants
        .filter((variant) => !selectedSize || variant.size === selectedSize)
        .filter((variant) => variant.color === color)
        .reduce((stock, variant) => stock + Number(variant.stock || 0), 0);
    }

    if (selectedSize) {
      return getFallbackVariantStock(selectedSize, color);
    }

    return getOptionStock(productDetails?.colorStock, color);
  };

  const availableSizes = sizes.filter(
    (sizeOption) => getSizeStock(sizeOption) > 0,
  );
  const availableColors = colors.filter(
    (colorOption) => getColorStock(colorOption) > 0,
  );

  useEffect(() => {
    if (selectedSize && !availableSizes.includes(selectedSize)) {
      setSelectedSize("");
    }
    if (selectedColor && !availableColors.includes(selectedColor)) {
      setSelectedColor("");
    }
  }, [
    selectedSize,
    selectedColor,
    productDetails?._id,
    availableSizes.join("|"),
    availableColors.join("|"),
  ]);

  useEffect(() => {
    setSelectedSize(sizes.length === 1 ? sizes[0] : "");
    setSelectedColor("");
  }, [productDetails?._id, sizes.length, sizes[0]]);

  // ======================================================
  // Rating
  // ======================================================

  function handleRatingChange(getRating) {
    setRating(getRating);
  }

  // ======================================================
  // Add To Cart
  // ======================================================

  function handleAddToCart(getCurrentProductId, getTotalStock) {
    // User must be logged in
    if (!user?.id) {
      toast({
        title: "Please login to add products to cart",
        variant: "destructive",
      });

      return;
    }

    // Validate product
    if (!getCurrentProductId) {
      toast({
        title: "Product information is missing",
        variant: "destructive",
      });

      return;
    }

    // Validate stock
    if (!getTotalStock || getTotalStock <= 0) {
      toast({
        title: "Product is out of stock",
        variant: "destructive",
      });

      return;
    }

    if (sizes.length > 0 && !selectedSize) {
      toast({
        title: "Please select a size",
        variant: "destructive",
      });
      return;
    }

    if (colors.length > 0 && !selectedColor) {
      toast({
        title: "Please select a color",
        variant: "destructive",
      });
      return;
    }

    const getCartItems = cartItems?.items || [];

    // Check existing quantity
    if (getCartItems.length) {
      const indexOfCurrentItem = getCartItems.findIndex(
        (item) => item.productId === getCurrentProductId,
      );

      if (indexOfCurrentItem > -1) {
        const getQuantity = getCartItems[indexOfCurrentItem].quantity;

        if (getQuantity + 1 > getTotalStock) {
          toast({
            title: `Only ${getQuantity} quantity can be added for this item`,
            variant: "destructive",
          });

          return;
        }
      }
    }

    // Add product to cart
    dispatch(
      addToCart({
        userId: user.id,
        productId: getCurrentProductId,
        quantity: 1,
        size: selectedSize,
        color: selectedColor,
      }),
    ).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchCartItems(user.id));

        toast({
          title: "Product is added to cart",
        });
      } else {
        toast({
          title: data?.payload?.message || "Unable to add product to cart",
          variant: "destructive",
        });
      }
    });
  }

  // ======================================================
  // Close Dialog
  // ======================================================

  function handleDialogClose() {
    setOpen(false);

    dispatch(setProductDetails());

    setRating(0);
    setReviewMsg("");
  }

  // ======================================================
  // Add Review
  // ======================================================

  function handleAddReview() {
    // Check login
    if (!user?.id) {
      toast({
        title: "Please login to add a review",
        variant: "destructive",
      });

      return;
    }

    // Check rating
    if (!rating) {
      toast({
        title: "Please select a rating",
        variant: "destructive",
      });

      return;
    }

    // Check review message
    if (!reviewMsg.trim()) {
      toast({
        title: "Please write a review",
        variant: "destructive",
      });

      return;
    }

    // Check product
    if (!productDetails?._id) {
      toast({
        title: "Product information is missing",
        variant: "destructive",
      });

      return;
    }

    dispatch(
      addReview({
        productId: productDetails._id,
        userId: user.id,
        userName: user.userName,
        reviewMessage: reviewMsg.trim(),
        reviewValue: rating,
      }),
    ).then((data) => {
      if (data?.payload?.success) {
        setRating(0);
        setReviewMsg("");

        dispatch(getReviews(productDetails._id));

        toast({
          title: "Review added successfully!",
        });
      } else {
        toast({
          title: data?.payload?.message || "Unable to add review",
          variant: "destructive",
        });
      }
    });
  }

  // ======================================================
  // Fetch Reviews
  // ======================================================

  useEffect(() => {
    if (productDetails?._id && open) {
      dispatch(getReviews(productDetails._id));
    }
  }, [productDetails?._id, open, dispatch]);

  // ======================================================
  // Average Review
  // ======================================================

  const averageReview =
    reviews && reviews.length > 0
      ? reviews.reduce(
          (sum, reviewItem) => sum + Number(reviewItem?.reviewValue || 0),
          0,
        ) / reviews.length
      : 0;

  // ======================================================
  // Render
  // ======================================================

  return (
    <Dialog open={open} onOpenChange={handleDialogClose}>
      <DialogContent
        className="
          grid
          grid-cols-1
          md:grid-cols-2
          gap-8
          sm:p-12
          max-w-[90vw]
          sm:max-w-[80vw]
          lg:max-w-[70vw]
          max-h-[90vh]
          overflow-y-auto
        "
      >
        {/* ==================================================
            ACCESSIBILITY
        ================================================== */}

        <DialogTitle className="sr-only">
          {productDetails?.title || "Product Details"}
        </DialogTitle>

        <DialogDescription className="sr-only">
          View product details, price, reviews and add the product to your
          shopping cart.
        </DialogDescription>

        {/* ==================================================
            PRODUCT IMAGE
        ================================================== */}

        <div
          className="
            relative
            overflow-hidden
            rounded-lg
            bg-muted
          "
        >
          <img
            src={productDetails?.image || FALLBACK_IMAGE}
            alt={productDetails?.title || "Product"}
            width={600}
            height={600}
            onError={(event) => {
              event.currentTarget.onerror = null;

              event.currentTarget.src = FALLBACK_IMAGE;
            }}
            className="
              aspect-square
              w-full
              object-cover
            "
          />
        </div>

        {/* ==================================================
            PRODUCT DETAILS
        ================================================== */}

        <div>
          {/* Product Title */}

          <h1
            className="
              text-3xl
              font-extrabold
              tracking-tight
            "
          >
            {productDetails?.title || "Product"}
          </h1>

          {/* Description */}

          <p
            className="
              text-muted-foreground
              text-lg
              mb-5
              mt-4
            "
          >
            {productDetails?.description || "No description available."}
          </p>

          {/* ==================================================
              PRICE
          ================================================== */}

          <div className="flex items-center gap-4">
            <p
              className={`
                text-3xl
                font-bold
                text-primary
                ${
                  productDetails?.salePrice > 0
                    ? "line-through text-muted-foreground"
                    : ""
                }
              `}
            >
              Rs. {Number(productDetails?.price || 0).toLocaleString("en-IN")}
            </p>

            {productDetails?.salePrice > 0 ? (
              <p
                className="
                  text-2xl
                  font-bold
                  text-primary
                "
              >
                Rs. {Number(productDetails.salePrice).toLocaleString("en-IN")}
              </p>
            ) : null}
          </div>

          <div className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
            <div className="rounded-md border px-3 py-2">
              <p className="text-muted-foreground">Quantity in stock</p>
              <p className="font-semibold">{productDetails?.totalStock ?? 0}</p>
            </div>
            <div className="rounded-md border px-3 py-2">
              <p className="text-muted-foreground">Available sizes</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {availableSizes.length > 0 ? (
                  availableSizes.map((sizeOption) => (
                    <button
                      key={sizeOption}
                      type="button"
                      onClick={() => setSelectedSize(sizeOption)}
                      className={`rounded border px-2 py-1 transition-colors ${
                        selectedSize === sizeOption
                          ? "border-primary bg-primary text-primary-foreground"
                          : "hover:border-primary"
                      }`}
                    >
                      {sizeOption} ({getSizeStock(sizeOption)} available)
                    </button>
                  ))
                ) : (
                  <span className="font-semibold">
                    {sizes.length > 0 ? "Unavailable" : "Not specified"}
                  </span>
                )}
              </div>
            </div>
            <div className="rounded-md border px-3 py-2">
              <p className="text-muted-foreground">Available colors</p>
              <div className="mt-1 flex flex-wrap gap-1">
                {availableColors.length > 0 ? (
                  availableColors.map((colorOption) => (
                    <button
                      key={colorOption}
                      type="button"
                      onClick={() => setSelectedColor(colorOption)}
                      className={`rounded border px-2 py-1 transition-colors ${
                        selectedColor === colorOption
                          ? "border-primary bg-primary text-primary-foreground"
                          : "hover:border-primary"
                      }`}
                    >
                      {colorOption} ({getColorStock(colorOption)} available)
                    </button>
                  ))
                ) : (
                  <span className="font-semibold">
                    {colors.length > 0 ? "Unavailable" : "Not specified"}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ==================================================
              RATING
          ================================================== */}

          <div
            className="
              flex
              items-center
              gap-2
              mt-3
            "
          >
            <div
              className="
                flex
                items-center
                gap-0.5
              "
            >
              <StarRatingComponent rating={averageReview} />
            </div>

            <span
              className="
                text-sm
                text-muted-foreground
              "
            >
              {averageReview.toFixed(1)} ({reviews?.length || 0} reviews)
            </span>
          </div>

          {/* ==================================================
              STOCK
          ================================================== */}

          <div className="mt-3">
            {productDetails?.totalStock > 0 ? (
              <p
                className="
                  text-sm
                  text-muted-foreground
                "
              >
                {productDetails.totalStock} items available
              </p>
            ) : (
              <p
                className="
                  text-sm
                  font-semibold
                  text-red-500
                "
              >
                Out of Stock
              </p>
            )}
          </div>

          {/* ==================================================
              ADD TO CART
          ================================================== */}

          <div className="mt-5 mb-5">
            {productDetails?.totalStock <= 0 ? (
              <Button
                disabled
                className="
                  w-full
                  opacity-60
                  cursor-not-allowed
                "
              >
                Out of Stock
              </Button>
            ) : (
              <Button
                className="
                  w-full
                  transition-all
                  duration-200
                  hover:scale-[1.01]
                "
                onClick={() =>
                  handleAddToCart(
                    productDetails?._id,
                    productDetails?.totalStock,
                  )
                }
              >
                Add to Cart
              </Button>
            )}
          </div>

          <Separator />

          {/* ==================================================
              REVIEWS
          ================================================== */}

          <div
            className="
              max-h-[300px]
              overflow-auto
              mt-5
              pr-2
            "
          >
            <h2
              className="
                text-xl
                font-bold
                mb-4
              "
            >
              Reviews
            </h2>

            <div className="grid gap-6">
              {reviews && reviews.length > 0 ? (
                reviews.map((reviewItem, index) => (
                  <div
                    key={reviewItem?._id || `${reviewItem?.userId}-${index}`}
                    className="
                        flex
                        gap-4
                      "
                  >
                    {/* Avatar */}

                    <Avatar
                      className="
                          w-10
                          h-10
                          border
                          shrink-0
                        "
                    >
                      <AvatarFallback>
                        {reviewItem?.userName?.charAt(0)?.toUpperCase() || "U"}
                      </AvatarFallback>
                    </Avatar>

                    {/* Review Content */}

                    <div
                      className="
                          grid
                          gap-1
                          min-w-0
                        "
                    >
                      <h3
                        className="
                            font-bold
                            break-words
                          "
                      >
                        {reviewItem?.userName || "User"}
                      </h3>

                      <div
                        className="
                            flex
                            items-center
                            gap-0.5
                          "
                      >
                        <StarRatingComponent
                          rating={Number(reviewItem?.reviewValue || 0)}
                        />
                      </div>

                      <p
                        className="
                            text-muted-foreground
                            break-words
                          "
                      >
                        {reviewItem?.reviewMessage || ""}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <p
                  className="
                    text-muted-foreground
                  "
                >
                  No reviews yet.
                </p>
              )}
            </div>

            {/* ==================================================
                WRITE REVIEW
            ================================================== */}

            <div
              className="
                mt-10
                flex
                flex-col
                gap-2
              "
            >
              <Label>Write a review</Label>

              {/* Rating Input */}

              <div className="flex gap-1">
                <StarRatingComponent
                  rating={rating}
                  handleRatingChange={handleRatingChange}
                />
              </div>

              {/* Review Input */}

              <Input
                name="reviewMsg"
                value={reviewMsg}
                onChange={(event) => setReviewMsg(event.target.value)}
                placeholder="Write a review..."
                maxLength={500}
              />

              {/* Submit */}

              <Button
                onClick={handleAddReview}
                disabled={reviewMsg.trim() === "" || rating === 0}
              >
                Submit Review
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ProductDetailsDialog;
