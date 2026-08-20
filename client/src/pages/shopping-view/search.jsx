import ProductDetailsDialog from "@/components/shopping-view/product-details";
import ShoppingProductTile from "@/components/shopping-view/product-tile";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { addToCart, fetchCartItems } from "@/store/shop/cart-slice";
import { fetchProductDetails } from "@/store/shop/products-slice";
import {
  getSearchResults,
  resetSearchResults,
} from "@/store/shop/search-slice";
import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";

function SearchProducts() {
  const [keyword, setKeyword] = useState("");
  const [openDetailsDialog, setOpenDetailsDialog] =
    useState(false);

  const [searchParams, setSearchParams] =
    useSearchParams();

  const dispatch = useDispatch();

  const { searchResults } = useSelector(
    (state) => state.shopSearch
  );

  const { productDetails } = useSelector(
    (state) => state.shopProducts
  );

  const { user } = useSelector(
    (state) => state.auth
  );

  const { cartItems } = useSelector(
    (state) => state.shopCart
  );

  const { toast } = useToast();

  // Get keyword from URL when page loads
  useEffect(() => {
    const urlKeyword =
      searchParams.get("keyword") || "";

    setKeyword(urlKeyword);
  }, []);

  // Debounced search
  useEffect(() => {
    const trimmedKeyword = keyword.trim();

    const timer = setTimeout(() => {
      if (trimmedKeyword.length >= 2) {
        setSearchParams({
          keyword: trimmedKeyword,
        });

        dispatch(
          getSearchResults(trimmedKeyword)
        );
      } else {
        setSearchParams({
          keyword: trimmedKeyword,
        });

        dispatch(resetSearchResults());
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [
    keyword,
    dispatch,
    setSearchParams,
  ]);

  // Add product to cart
  function handleAddtoCart(
    getCurrentProductId,
    getTotalStock
  ) {
    const getCartItems =
      cartItems?.items || [];

    if (getCartItems.length) {
      const indexOfCurrentItem =
        getCartItems.findIndex(
          (item) =>
            item.productId ===
            getCurrentProductId
        );

      if (indexOfCurrentItem > -1) {
        const getQuantity =
          getCartItems[indexOfCurrentItem]
            .quantity;

        if (
          getQuantity + 1 >
          getTotalStock
        ) {
          toast({
            title: `Only ${getQuantity} quantity can be added for this item`,
            variant: "destructive",
          });

          return;
        }
      }
    }

    dispatch(
      addToCart({
        userId: user?.id,
        productId: getCurrentProductId,
        quantity: 1,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        dispatch(fetchCartItems(user?.id));

        toast({
          title: "Product is added to cart",
        });
      }
    });
  }

  // Product details
  function handleGetProductDetails(
    getCurrentProductId
  ) {
    dispatch(
      fetchProductDetails(
        getCurrentProductId
      )
    );
  }

  // Open product details dialog
  useEffect(() => {
    if (productDetails !== null) {
      setOpenDetailsDialog(true);
    }
  }, [productDetails]);

  // Clear search
  function handleClearSearch() {
    setKeyword("");
    dispatch(resetSearchResults());
  }

  return (
    <div className="container mx-auto md:px-6 px-4 py-8">

      {/* Search Header */}
      <div className="max-w-3xl mx-auto mb-10">

        <div className="text-center mb-5">
          <h1 className="text-3xl md:text-4xl font-bold">
            Search Products
          </h1>

          <p className="text-muted-foreground mt-2">
            Find products you are looking for
          </p>
        </div>

        {/* Search Input */}
        <div className="relative">

          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
            size={20}
          />

          <Input
            value={keyword}
            name="keyword"
            onChange={(event) =>
              setKeyword(event.target.value)
            }
            className="py-6 pl-12 pr-12 text-base"
            placeholder="Search products, categories, brands..."
          />

          {keyword && (
            <button
              type="button"
              onClick={handleClearSearch}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              <X size={18} />
            </button>
          )}

        </div>

      </div>

      {/* Search Result Information */}
      {keyword.trim().length >= 2 && (
        <div className="flex items-center justify-between mb-5">

          <div>
            <h2 className="text-xl font-semibold">
              Search results
            </h2>

            <p className="text-sm text-muted-foreground">
              {searchResults.length} products found
              for "{keyword}"
            </p>
          </div>

        </div>
      )}

      {/* No Results */}
      {keyword.trim().length >= 2 &&
      searchResults.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">

          <Search
            size={48}
            className="text-muted-foreground mb-4"
          />

          <h2 className="text-2xl font-bold">
            No products found
          </h2>

          <p className="text-muted-foreground mt-2 max-w-md">
            We couldn't find any products matching
            "{keyword}". Try searching for another
            product or category.
          </p>

          <Button
            variant="outline"
            className="mt-5"
            onClick={handleClearSearch}
          >
            Clear Search
          </Button>

        </div>
      ) : null}

      {/* Products */}
      {searchResults.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">

          {searchResults.map((item) => (
            <ShoppingProductTile
              key={item?._id}
              handleAddtoCart={
                handleAddtoCart
              }
              product={item}
              handleGetProductDetails={
                handleGetProductDetails
              }
            />
          ))}

        </div>
      )}

      {/* Product Details */}
      <ProductDetailsDialog
        open={openDetailsDialog}
        setOpen={setOpenDetailsDialog}
        productDetails={productDetails}
      />

    </div>
  );
}

export default SearchProducts;