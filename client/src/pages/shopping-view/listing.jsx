import ProductFilter from "@/components/shopping-view/filter";
import ProductDetailsDialog from "@/components/shopping-view/product-details";
import ShoppingProductTile from "@/components/shopping-view/product-tile";

import { Button } from "@/components/ui/button";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useToast } from "@/components/ui/use-toast";

import { sortOptions } from "@/config";

import {
  addToCart,
  fetchCartItems,
} from "@/store/shop/cart-slice";

import {
  fetchAllFilteredProducts,
  fetchProductDetails,
} from "@/store/shop/products-slice";

import { ArrowUpDownIcon } from "lucide-react";

import {
  useEffect,
  useState,
} from "react";

import {
  useDispatch,
  useSelector,
} from "react-redux";

import {
  useSearchParams,
} from "react-router-dom";


// ======================================================
// CREATE QUERY STRING
// ======================================================

function createSearchParamsHelper(filterParams) {
  const queryParams = [];

  for (const [key, value] of Object.entries(filterParams)) {
    if (
      Array.isArray(value) &&
      value.length > 0
    ) {
      queryParams.push(
        `${key}=${encodeURIComponent(
          value.join(",")
        )}`
      );
    }
  }

  return queryParams.join("&");
}


// ======================================================
// SHOPPING LISTING
// ======================================================

function ShoppingListing() {
  const dispatch = useDispatch();

  const {
    productList,
    productDetails,
    isLoading,
  } = useSelector(
    (state) => state.shopProducts
  );

  const { cartItems } = useSelector(
    (state) => state.shopCart
  );

  const { user } = useSelector(
    (state) => state.auth
  );

  const [filters, setFilters] = useState({});
  const [sort, setSort] = useState(
    "price-lowtohigh"
  );

  const [
    searchParams,
    setSearchParams,
  ] = useSearchParams();

  const [
    openDetailsDialog,
    setOpenDetailsDialog,
  ] = useState(false);

  const { toast } = useToast();


  // ======================================================
  // CATEGORY FROM URL
  // ======================================================

  const categorySearchParam =
    searchParams.get("category");


  // ======================================================
  // INITIALIZE FILTERS
  // ======================================================

  useEffect(() => {
    let initialFilters = {};

    // ------------------------------------------
    // URL filters have priority
    // ------------------------------------------

    if (searchParams.toString()) {
      searchParams.forEach((value, key) => {
        if (value) {
          initialFilters[key] =
            value
              .split(",")
              .filter(Boolean);
        }
      });
    }

    // ------------------------------------------
    // If URL has no filters,
    // restore session filters
    // ------------------------------------------

    if (
      Object.keys(initialFilters).length === 0
    ) {
      try {
        const savedFilters =
          JSON.parse(
            sessionStorage.getItem("filters")
          );

        if (
          savedFilters &&
          typeof savedFilters === "object"
        ) {
          initialFilters = savedFilters;
        }
      } catch (error) {
        console.error(
          "Error reading saved filters:",
          error
        );

        initialFilters = {};
      }
    }

    setFilters(initialFilters);

    // Save restored filters
    sessionStorage.setItem(
      "filters",
      JSON.stringify(initialFilters)
    );

  }, [searchParams]);


  // ======================================================
  // SORT
  // ======================================================

  function handleSort(value) {
    setSort(value);
  }


  // ======================================================
  // FILTER
  // ======================================================

  function handleFilter(
    getSectionId,
    getCurrentOption
  ) {
    setFilters((previousFilters) => {
      const updatedFilters = {
        ...previousFilters,
      };

      // Make a new array instead of mutating
      // the previous state
      const currentValues =
        Array.isArray(
          updatedFilters[getSectionId]
        )
          ? [
              ...updatedFilters[
                getSectionId
              ],
            ]
          : [];

      const optionIndex =
        currentValues.indexOf(
          getCurrentOption
        );

      // ------------------------------------------
      // ADD OPTION
      // ------------------------------------------

      if (optionIndex === -1) {
        currentValues.push(
          getCurrentOption
        );
      }

      // ------------------------------------------
      // REMOVE OPTION
      // ------------------------------------------

      else {
        currentValues.splice(
          optionIndex,
          1
        );
      }

      // ------------------------------------------
      // Update section
      // ------------------------------------------

      if (currentValues.length > 0) {
        updatedFilters[getSectionId] =
          currentValues;
      } else {
        delete updatedFilters[
          getSectionId
        ];
      }

      // ------------------------------------------
      // Save filters
      // ------------------------------------------

      sessionStorage.setItem(
        "filters",
        JSON.stringify(updatedFilters)
      );

      // ------------------------------------------
      // Update URL ONCE
      // ------------------------------------------

      const queryString =
        createSearchParamsHelper(
          updatedFilters
        );

      if (queryString) {
        setSearchParams(
          new URLSearchParams(
            queryString
          ),
          {
            replace: true,
          }
        );
      } else {
        setSearchParams(
          {},
          {
            replace: true,
          }
        );
      }

      return updatedFilters;
    });
  }


  // ======================================================
  // PRODUCT DETAILS
  // ======================================================

  function handleGetProductDetails(
    productId
  ) {
    if (!productId) return;

    dispatch(
      fetchProductDetails(productId)
    );
  }


  // ======================================================
  // ADD TO CART
  // ======================================================

  function handleAddtoCart(
    productId,
    totalStock
  ) {
    if (!user?.id) {
      toast({
        title:
          "Please login to add products to cart",
        variant: "destructive",
      });

      return;
    }

    const items =
      cartItems?.items || [];

    const existingItem =
      items.find(
        (item) =>
          item.productId === productId
      );

    if (existingItem) {
      const currentQuantity =
        existingItem.quantity;

      if (
        currentQuantity + 1 >
        totalStock
      ) {
        toast({
          title: `Only ${currentQuantity} quantity can be added for this item`,
          variant: "destructive",
        });

        return;
      }
    }

    dispatch(
      addToCart({
        userId: user.id,
        productId,
        quantity: 1,
      })
    ).then((data) => {
      if (data?.payload?.success) {
        dispatch(
          fetchCartItems(user.id)
        );

        toast({
          title:
            "Product is added to cart",
        });
      } else {
        toast({
          title:
            data?.payload?.message ||
            "Unable to add product to cart",
          variant: "destructive",
        });
      }
    });
  }


  // ======================================================
  // FETCH PRODUCTS
  // ======================================================

  useEffect(() => {
    if (!sort) return;

    dispatch(
      fetchAllFilteredProducts({
        filterParams: filters,
        sortParams: sort,
      })
    );
  }, [
    dispatch,
    filters,
    sort,
  ]);


  // ======================================================
  // PRODUCT DETAILS DIALOG
  // ======================================================

  useEffect(() => {
    if (productDetails) {
      setOpenDetailsDialog(true);
    }
  }, [productDetails]);


  // ======================================================
  // CLOSE PRODUCT DETAILS
  // ======================================================

  function handleCloseDetails() {
    setOpenDetailsDialog(false);
  }


  // ======================================================
  // CLEAR FILTERS
  // ======================================================

  function handleClearFilters() {
    setFilters({});

    sessionStorage.removeItem(
      "filters"
    );

    setSearchParams(
      {},
      {
        replace: true,
      }
    );
  }


  // ======================================================
  // RENDER
  // ======================================================

  return (
    <div
      className="
        grid
        grid-cols-1
        md:grid-cols-[200px_1fr]
        gap-6
        p-4
        md:p-6
      "
    >

      {/* ==================================================
          FILTER SIDEBAR
      ================================================== */}

      <ProductFilter
        filters={filters}
        handleFilter={handleFilter}
      />


      {/* ==================================================
          PRODUCTS SECTION
      ================================================== */}

      <div
        className="
          bg-background
          w-full
          rounded-lg
          shadow-sm
          border
          border-border/50
        "
      >

        {/* ==================================================
            HEADER
        ================================================== */}

        <div
          className="
            p-4
            border-b
            flex
            flex-col
            sm:flex-row
            sm:items-center
            sm:justify-between
            gap-3
          "
        >

          <div>
            <h2
              className="
                text-lg
                font-extrabold
              "
            >
              {categorySearchParam
                ? `${
                    categorySearchParam
                      .charAt(0)
                      .toUpperCase() +
                    categorySearchParam.slice(1)
                  } Products`
                : "All Products"}
            </h2>

            <p
              className="
                text-sm
                text-muted-foreground
              "
            >
              {productList?.length || 0}{" "}
              products found
            </p>
          </div>


          {/* ==================================================
              SORT
          ================================================== */}

          <DropdownMenu>
            <DropdownMenuTrigger
              asChild
            >
              <Button
                variant="outline"
                size="sm"
                className="
                  flex
                  items-center
                  gap-1
                "
              >
                <ArrowUpDownIcon
                  className="h-4 w-4"
                />

                <span>
                  Sort by
                </span>
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent
              align="end"
              className="w-[220px]"
            >
              <DropdownMenuRadioGroup
                value={sort}
                onValueChange={
                  handleSort
                }
              >
                {sortOptions.map(
                  (sortItem) => (
                    <DropdownMenuRadioItem
                      key={sortItem.id}
                      value={sortItem.id}
                    >
                      {sortItem.label}
                    </DropdownMenuRadioItem>
                  )
                )}
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>


        {/* ==================================================
            LOADING
        ================================================== */}

        {isLoading ? (
          <div
            className="
              flex
              items-center
              justify-center
              py-20
            "
          >
            <div
              className="
                h-10
                w-10
                animate-spin
                rounded-full
                border-4
                border-primary
                border-t-transparent
              "
            />

            <span
              className="
                ml-3
                text-sm
                text-muted-foreground
              "
            >
              Loading products...
            </span>
          </div>

        ) : productList &&
          productList.length > 0 ? (

          /* ==================================================
              PRODUCT GRID
          ================================================== */

          <div
            className="
              grid
              grid-cols-1
              sm:grid-cols-2
              md:grid-cols-3
              lg:grid-cols-4
              gap-4
              p-4
            "
          >
            {productList.map(
              (productItem) => (
                <ShoppingProductTile
                  key={
                    productItem?._id
                  }
                  product={
                    productItem
                  }
                  handleGetProductDetails={
                    handleGetProductDetails
                  }
                  handleAddtoCart={
                    handleAddtoCart
                  }
                />
              )
            )}
          </div>

        ) : (

          /* ==================================================
              NO PRODUCTS
          ================================================== */

          <div
            className="
              flex
              flex-col
              items-center
              justify-center
              py-20
              px-4
              text-center
            "
          >
            <h3
              className="
                text-lg
                font-semibold
              "
            >
              No products found
            </h3>

            <p
              className="
                text-sm
                text-muted-foreground
                mt-1
              "
            >
              There are no products
              available with the
              selected filters.
            </p>

            <Button
              variant="outline"
              className="mt-5"
              onClick={
                handleClearFilters
              }
            >
              Clear Filters
            </Button>
          </div>
        )}
      </div>


      {/* ==================================================
          PRODUCT DETAILS DIALOG
      ================================================== */}

      <ProductDetailsDialog
        open={
          openDetailsDialog
        }
        setOpen={
          handleCloseDetails
        }
        productDetails={
          productDetails
        }
      />

    </div>
  );
}

export default ShoppingListing;