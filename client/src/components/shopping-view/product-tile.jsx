import { Card, CardContent, CardFooter } from "../ui/card";
import { Button } from "../ui/button";
import {
  brandOptionsMap,
  categoryOptionsMap,
} from "@/config";
import { Badge } from "../ui/badge";

const FALLBACK_IMAGE =
  "https://placehold.co/600x750/e2e8f0/334155?text=Product+Image";

function ShoppingProductTile({
  product,
  handleGetProductDetails,
  handleAddtoCart,
}) {
  const price = Number(product?.price) || 0;
  const salePrice = Number(product?.salePrice) || 0;
  const stock = Number(product?.totalStock) || 0;

  const hasSale =
    salePrice > 0 && salePrice < price;

  const isOutOfStock = stock <= 0;

  const isLowStock =
    stock > 0 && stock < 10;

  const discountPercentage =
    hasSale && price > 0
      ? Math.round(
          ((price - salePrice) / price) * 100
        )
      : 0;

  const categoryName =
    categoryOptionsMap[product?.category] ||
    product?.category ||
    "Category";

  const brandName =
    brandOptionsMap[product?.brand] ||
    product?.brand ||
    "";

  const formatPrice = (value) => {
    return new Intl.NumberFormat("en-IN").format(
      value
    );
  };

  const handleProductClick = () => {
    if (!product?._id) return;

    handleGetProductDetails(product._id);
  };

  const handleCartClick = (event) => {
    event.stopPropagation();

    if (!product?._id || isOutOfStock) return;

    handleAddtoCart(
      product._id,
      stock
    );
  };

  const handleImageError = (event) => {
    event.currentTarget.onerror = null;
    event.currentTarget.src = FALLBACK_IMAGE;
  };

  return (
    <Card
      className="
        w-full
        max-w-sm
        mx-auto
        overflow-hidden
        group
        transition-all
        duration-300
        hover:-translate-y-1
        hover:shadow-lg
      "
    >
      {/* Product Click Area */}
      <div
        onClick={handleProductClick}
        className="cursor-pointer"
      >
        {/* Product Image */}
        <div className="relative overflow-hidden bg-muted">
          <img
            src={
              product?.image || FALLBACK_IMAGE
            }
            alt={
              product?.title ||
              "Sajilo Shop product"
            }
            loading="lazy"
            onError={handleImageError}
            className="
              w-full
              h-[280px]
              sm:h-[300px]
              object-cover
              transition-transform
              duration-300
              group-hover:scale-105
            "
          />

          {/* Stock Badge */}
          {isOutOfStock ? (
            <Badge
              className="
                absolute
                top-3
                left-3
                bg-red-500
                hover:bg-red-500
              "
            >
              Out of Stock
            </Badge>
          ) : isLowStock ? (
            <Badge
              className="
                absolute
                top-3
                left-3
                bg-orange-500
                hover:bg-orange-500
              "
            >
              Only {stock} left
            </Badge>
          ) : null}

          {/* Sale Badge */}
          {hasSale &&
          discountPercentage > 0 &&
          !isOutOfStock ? (
            <Badge
              className="
                absolute
                top-3
                right-3
                bg-red-500
                hover:bg-red-500
              "
            >
              -{discountPercentage}%
            </Badge>
          ) : null}
        </div>

        {/* Product Information */}
        <CardContent className="p-4">
          {/* Title */}
          <h2
            className="
              text-lg
              font-semibold
              mb-2
              line-clamp-2
              min-h-[56px]
            "
          >
            {product?.title ||
              "Untitled Product"}
          </h2>

          {/* Category + Brand */}
          <div
            className="
              flex
              items-center
              justify-between
              gap-3
              mb-3
            "
          >
            <span
              className="
                text-sm
                text-muted-foreground
                truncate
              "
            >
              {categoryName}
            </span>

            {brandName && (
              <span
                className="
                  text-sm
                  text-muted-foreground
                  truncate
                "
              >
                {brandName}
              </span>
            )}
          </div>

          {/* Price */}
          <div className="flex items-center gap-3">
            {hasSale ? (
              <>
                <span
                  className="
                    text-sm
                    text-muted-foreground
                    line-through
                  "
                >
                  Rs. {formatPrice(price)}
                </span>

                <span
                  className="
                    text-lg
                    font-bold
                    text-primary
                  "
                >
                  Rs. {formatPrice(salePrice)}
                </span>
              </>
            ) : (
              <span
                className="
                  text-lg
                  font-bold
                  text-primary
                "
              >
                Rs. {formatPrice(price)}
              </span>
            )}
          </div>
        </CardContent>
      </div>

      {/* Add To Cart */}
      <CardFooter className="p-4 pt-0">
        {isOutOfStock ? (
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
            onClick={handleCartClick}
            className="
              w-full
              transition-all
              duration-200
              hover:scale-[1.02]
            "
          >
            Add to Cart
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

export default ShoppingProductTile;