import { Minus, Plus, Trash } from "lucide-react";
import { Button } from "../ui/button";
import { useDispatch, useSelector } from "react-redux";
import {
  deleteCartItem,
  updateCartQuantity,
} from "@/store/shop/cart-slice";
import { useToast } from "../ui/use-toast";

function UserCartItemsContent({ cartItem }) {
  const dispatch = useDispatch();
  const { toast } = useToast();

  const { user } = useSelector(
    (state) => state.auth
  );

  const { isLoading } = useSelector(
    (state) => state.shopCart
  );

  const { productList = [] } = useSelector(
    (state) => state.shopProducts
  );

  // =====================================================
  // PRODUCT PRICE
  // =====================================================

  const unitPrice =
    Number(cartItem?.salePrice) > 0
      ? Number(cartItem.salePrice)
      : Number(cartItem?.price) || 0;

  const quantity =
    Number(cartItem?.quantity) || 0;

  const itemTotal = Number(
    (unitPrice * quantity).toFixed(2)
  );

  // =====================================================
  // FIND PRODUCT
  // =====================================================

  const currentProduct = productList.find(
    (product) =>
      product?._id === cartItem?.productId
  );

  const totalStock = Number(
    currentProduct?.totalStock ?? 0
  );

  // =====================================================
  // UPDATE QUANTITY
  // =====================================================

  const handleUpdateQuantity = async (
    cartItem,
    action
  ) => {
    if (!user?.id || !cartItem?.productId) {
      toast({
        title: "Unable to update cart",
        description:
          "User or product information is missing.",
        variant: "destructive",
      });

      return;
    }

    const currentQuantity =
      Number(cartItem.quantity) || 0;

    let newQuantity;

    if (action === "plus") {
      newQuantity = currentQuantity + 1;
    } else {
      newQuantity = currentQuantity - 1;
    }

    if (newQuantity < 1) {
      return;
    }

    // =================================================
    // STOCK CHECK
    // =================================================

    if (
      action === "plus" &&
      currentProduct &&
      newQuantity > totalStock
    ) {
      toast({
        title: "Stock limit reached",
        description: `Only ${totalStock} item${
          totalStock === 1 ? "" : "s"
        } available.`,
        variant: "destructive",
      });

      return;
    }

    try {
      const result = await dispatch(
        updateCartQuantity({
          userId: user.id,
          productId: cartItem.productId,
          quantity: newQuantity,
        })
      );

      if (result?.payload?.success) {
        toast({
          title: "Cart updated successfully",
        });
      } else {
        toast({
          title: "Unable to update cart",
          description:
            result?.payload?.message ||
            "Something went wrong.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(
        "Update cart quantity error:",
        error
      );

      toast({
        title: "Something went wrong",
        description:
          "Unable to update cart quantity.",
        variant: "destructive",
      });
    }
  };

  // =====================================================
  // DELETE CART ITEM
  // =====================================================

  const handleCartItemDelete = async (
    cartItem
  ) => {
    if (!user?.id || !cartItem?.productId) {
      toast({
        title: "Unable to remove item",
        description:
          "User or product information is missing.",
        variant: "destructive",
      });

      return;
    }

    try {
      const result = await dispatch(
        deleteCartItem({
          userId: user.id,
          productId: cartItem.productId,
        })
      );

      if (result?.payload?.success) {
        toast({
          title: "Cart item removed successfully",
        });
      } else {
        toast({
          title: "Unable to remove item",
          description:
            result?.payload?.message ||
            "Something went wrong.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(
        "Delete cart item error:",
        error
      );

      toast({
        title: "Something went wrong",
        description:
          "Unable to remove cart item.",
        variant: "destructive",
      });
    }
  };

  // =====================================================
  // STOCK STATUS
  // =====================================================

  const isOutOfStock =
    currentProduct &&
    totalStock <= 0;

  const isAtStockLimit =
    currentProduct &&
    quantity >= totalStock;

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="flex items-center gap-4">
      {/* PRODUCT IMAGE */}

      <img
        src={
          cartItem?.image ||
          "/placeholder-product.png"
        }
        alt={
          cartItem?.title ||
          "Product"
        }
        className="h-20 w-20 rounded object-cover"
      />

      {/* PRODUCT INFORMATION */}

      <div className="min-w-0 flex-1">
        <h3 className="truncate font-extrabold">
          {cartItem?.title ||
            "Product unavailable"}
        </h3>

        {/* NPR UNIT PRICE */}

        <p className="mt-1 text-sm text-muted-foreground">
          Rs. {unitPrice.toLocaleString("en-NP")} each
        </p>

        {/* QUANTITY CONTROLS */}

        <div className="mt-2 flex items-center gap-2">
          {/* MINUS */}

          <Button
            variant="outline"
            className="h-8 w-8 rounded-full"
            size="icon"
            disabled={
              isLoading ||
              quantity <= 1
            }
            onClick={() =>
              handleUpdateQuantity(
                cartItem,
                "minus"
              )
            }
          >
            <Minus className="h-4 w-4" />

            <span className="sr-only">
              Decrease quantity
            </span>
          </Button>

          {/* QUANTITY */}

          <span className="min-w-[24px] text-center font-semibold">
            {quantity}
          </span>

          {/* PLUS */}

          <Button
            variant="outline"
            className="h-8 w-8 rounded-full"
            size="icon"
            disabled={
              isLoading ||
              isOutOfStock ||
              isAtStockLimit
            }
            onClick={() =>
              handleUpdateQuantity(
                cartItem,
                "plus"
              )
            }
          >
            <Plus className="h-4 w-4" />

            <span className="sr-only">
              Increase quantity
            </span>
          </Button>
        </div>

        {/* STOCK MESSAGE */}

        {currentProduct &&
          isAtStockLimit && (
            <p className="mt-1 text-xs text-muted-foreground">
              Maximum available stock reached.
            </p>
          )}

        {isOutOfStock && (
          <p className="mt-1 text-xs font-medium text-destructive">
            This product is currently out of stock.
          </p>
        )}
      </div>

      {/* PRICE + DELETE */}

      <div className="flex flex-col items-end gap-1">
        {/* NPR ITEM TOTAL */}

        <p className="font-semibold">
          Rs. {itemTotal.toLocaleString("en-NP")}
        </p>

        {/* DELETE */}

        <button
          type="button"
          disabled={isLoading}
          onClick={() =>
            handleCartItemDelete(
              cartItem
            )
          }
          className="rounded p-1 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50"
          aria-label={`Remove ${
            cartItem?.title || "item"
          } from cart`}
        >
          <Trash size={20} />
        </button>
      </div>
    </div>
  );
}

export default UserCartItemsContent;