import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../ui/button";
import {
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "../ui/sheet";
import UserCartItemsContent from "./cart-items-content";

function UserCartWrapper({
  cartItems = [],
  setOpenCartSheet,
}) {
  const navigate = useNavigate();

  // =====================================================
  // CALCULATE CART TOTAL
  // =====================================================

  const totalCartAmount = useMemo(() => {
    if (
      !Array.isArray(cartItems) ||
      cartItems.length === 0
    ) {
      return 0;
    }

    const total = cartItems.reduce(
      (sum, currentItem) => {
        const price =
          Number(currentItem?.salePrice) > 0
            ? Number(currentItem.salePrice)
            : Number(currentItem?.price) || 0;

        const quantity =
          Number(currentItem?.quantity) || 0;

        return sum + price * quantity;
      },
      0
    );

    return Number(total.toFixed(2));
  }, [cartItems]);

  // =====================================================
  // CHECKOUT
  // =====================================================

  const handleCheckout = () => {
    if (!cartItems.length) {
      return;
    }

    setOpenCartSheet(false);
    navigate("/shop/checkout");
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <SheetContent className="sm:max-w-md">
      <SheetHeader>
        <SheetTitle>
          Your Cart
          {cartItems.length > 0
            ? ` (${cartItems.length})`
            : ""}
        </SheetTitle>
      </SheetHeader>

      {/* CART ITEMS */}

      <div className="mt-8 max-h-[55vh] space-y-4 overflow-y-auto pr-1">
        {cartItems.length > 0 ? (
          cartItems.map((item, index) => (
            <UserCartItemsContent
              key={
                item?.productId ||
                item?._id ||
                index
              }
              cartItem={item}
            />
          ))
        ) : (
          <div className="py-10 text-center">
            <p className="text-sm text-muted-foreground">
              Your cart is empty.
            </p>
          </div>
        )}
      </div>

      {/* TOTAL */}

      {cartItems.length > 0 && (
        <div className="mt-8 space-y-4">
          <div className="flex items-center justify-between border-t pt-4">
            <span className="font-bold">
              Total
            </span>

            <span className="font-bold">
              Rs.{" "}
              {totalCartAmount.toLocaleString("en-NP")}
            </span>
          </div>
        </div>
      )}

      {/* CHECKOUT */}

      <Button
        onClick={handleCheckout}
        disabled={cartItems.length === 0}
        className="mt-6 w-full"
      >
        {cartItems.length > 0
          ? "Proceed to Checkout"
          : "Cart is Empty"}
      </Button>
    </SheetContent>
  );
}

export default UserCartWrapper;