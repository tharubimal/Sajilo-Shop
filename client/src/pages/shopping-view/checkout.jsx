import Address from "@/components/shopping-view/address";
import UserCartItemsContent from "@/components/shopping-view/cart-items-content";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";

import { useDispatch, useSelector } from "react-redux";
import { useEffect, useState } from "react";

import {
  createOrder,
  createEsewaOrder,
} from "@/store/shop/order-slice";

import { fetchCartItems } from "@/store/shop/cart-slice";

import img from "../../assets/account.jpg";

function ShoppingCheckout() {
  const dispatch = useDispatch();
  const { toast } = useToast();

  // =====================================================
  // REDUX STATE
  // =====================================================

  const { cartItems } = useSelector(
    (state) => state.shopCart
  );

  const { user } = useSelector(
    (state) => state.auth
  );

  const { esewaPaymentData } = useSelector(
    (state) => state.shopOrder
  );

  // =====================================================
  // LOCAL STATE
  // =====================================================

  const [
    currentSelectedAddress,
    setCurrentSelectedAddress,
  ] = useState(null);

  const [isCodStart, setIsCodStart] =
    useState(false);

  const [
    isEsewaPaymentStart,
    setIsEsewaPaymentStart,
  ] = useState(false);

  // =====================================================
  // FETCH CART
  // =====================================================

  useEffect(() => {
    if (user?.id) {
      dispatch(fetchCartItems(user.id));
    }
  }, [dispatch, user?.id]);

  // =====================================================
  // TOTAL CART AMOUNT
  // Product prices are already NPR
  // =====================================================

  const totalCartAmount =
    cartItems?.items?.length > 0
      ? cartItems.items.reduce(
          (total, item) => {
            const price =
              Number(item?.salePrice) > 0
                ? Number(item.salePrice)
                : Number(item?.price) || 0;

            return (
              total +
              price *
                Number(item?.quantity || 0)
            );
          },
          0
        )
      : 0;

  // =====================================================
  // VALIDATE CHECKOUT
  // =====================================================

  function validateCheckout() {
    if (
      !cartItems?.items ||
      cartItems.items.length === 0
    ) {
      toast({
        title:
          "Your cart is empty. Please add items to proceed.",
        variant: "destructive",
      });

      return false;
    }

    if (!currentSelectedAddress) {
      toast({
        title:
          "Please select a delivery address.",
        variant: "destructive",
      });

      return false;
    }

    if (!user?.id) {
      toast({
        title:
          "Please login before placing an order.",
        variant: "destructive",
      });

      return false;
    }

    return true;
  }

  // =====================================================
  // ORDER DATA
  // =====================================================

  function getOrderData() {
    return {
      userId: user?.id,

      cartItems: cartItems.items.map(
        (item) => ({
          productId: item?.productId,
          quantity: Number(item?.quantity),
        })
      ),

      addressInfo: {
        address:
          currentSelectedAddress?.address || "",

        city:
          currentSelectedAddress?.city || "",

        pincode:
          currentSelectedAddress?.pincode || "",

        phone:
          currentSelectedAddress?.phone || "",

        notes:
          currentSelectedAddress?.notes || "",
      },
    };
  }

  // =====================================================
  // CASH ON DELIVERY
  // =====================================================

  function handleCashOnDelivery() {
    if (!validateCheckout()) {
      return;
    }

    setIsCodStart(true);

    const orderData = getOrderData();

    dispatch(createOrder(orderData))
      .then((result) => {
        if (result?.payload?.success) {
          toast({
            title:
              "Order placed successfully!",
          });

          setIsCodStart(false);

          window.location.href =
            "/shop/payment-success";
        } else {
          setIsCodStart(false);

          toast({
            title:
              result?.payload?.message ||
              "Unable to place order.",
            variant: "destructive",
          });
        }
      })
      .catch((error) => {
        console.error(
          "COD order error:",
          error
        );

        setIsCodStart(false);

        toast({
          title:
            "Something went wrong while placing the order.",
          variant: "destructive",
        });
      });
  }

  // =====================================================
  // ESEWA PAYMENT
  // =====================================================

  function handleInitiateEsewaPayment() {
    if (!validateCheckout()) {
      return;
    }

    setIsEsewaPaymentStart(true);

    const orderData = getOrderData();

    dispatch(createEsewaOrder(orderData))
      .then((result) => {
        if (result?.payload?.success) {
          // Save order ID before redirecting to eSewa
          sessionStorage.setItem(
            "currentOrderId",
            result.payload.orderId
          );

          // eSewa form will automatically submit
          // from the useEffect below
        } else {
          setIsEsewaPaymentStart(false);

          toast({
            title:
              result?.payload?.message ||
              "Unable to create eSewa payment.",
            variant: "destructive",
          });
        }
      })
      .catch((error) => {
        console.error(
          "eSewa payment error:",
          error
        );

        setIsEsewaPaymentStart(false);

        toast({
          title:
            "Something went wrong with eSewa.",
          variant: "destructive",
        });
      });
  }

  // =====================================================
  // AUTO SUBMIT ESEWA FORM
  // =====================================================

  useEffect(() => {
    if (
      !esewaPaymentData?.gatewayUrl ||
      !esewaPaymentData?.fields
    ) {
      return;
    }

    const {
      gatewayUrl,
      fields,
    } = esewaPaymentData;

    const form =
      document.createElement("form");

    form.method = "POST";
    form.action = gatewayUrl;

    Object.entries(fields).forEach(
      ([name, value]) => {
        const input =
          document.createElement("input");

        input.type = "hidden";
        input.name = name;
        input.value = value;

        form.appendChild(input);
      }
    );

    document.body.appendChild(form);

    form.submit();

    return () => {
      if (form.parentNode) {
        form.parentNode.removeChild(form);
      }
    };
  }, [esewaPaymentData]);

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="flex flex-col">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="relative h-[300px] w-full overflow-hidden">
        <img
          src={img}
          alt="Checkout"
          className="h-full w-full object-cover object-center"
        />

        <div className="absolute inset-0 flex items-center justify-center bg-black/40">
          <h1 className="text-4xl font-bold text-white">
            Checkout
          </h1>
        </div>
      </div>

      {/* =================================================
          CHECKOUT CONTENT
      ================================================= */}

      <div className="grid grid-cols-1 gap-6 p-5 md:grid-cols-2">

        {/* =================================================
            ADDRESS
        ================================================= */}

        <div>
          <Address
            selectedId={
              currentSelectedAddress
            }
            setCurrentSelectedAddress={
              setCurrentSelectedAddress
            }
          />
        </div>

        {/* =================================================
            ORDER SUMMARY
        ================================================= */}

        <div className="flex flex-col gap-4">

          <h2 className="text-xl font-bold">
            Order Summary
          </h2>

          {/* =================================================
              CART ITEMS
          ================================================= */}

          <div className="flex flex-col gap-4">

            {cartItems?.items?.length > 0 ? (
              cartItems.items.map(
                (item) => (
                  <UserCartItemsContent
                    key={item.productId}
                    cartItem={item}
                  />
                )
              )
            ) : (
              <p className="text-muted-foreground">
                Your cart is empty.
              </p>
            )}

          </div>

          {/* =================================================
              TOTAL
          ================================================= */}

          <div className="mt-5 border-t pt-5">

            <div className="flex items-center justify-between text-lg">

              <span className="font-bold">
                Total
              </span>

              <span className="font-bold">
                Rs.{" "}
                {totalCartAmount.toLocaleString(
                  "en-NP"
                )}
              </span>

            </div>

          </div>

          {/* =================================================
              PAYMENT METHODS
          ================================================= */}

          <div className="mt-4 flex w-full flex-col gap-3">

            {/* =================================================
                CASH ON DELIVERY
            ================================================= */}

            <Button
              onClick={
                handleCashOnDelivery
              }
              disabled={
                isCodStart ||
                isEsewaPaymentStart
              }
              className="w-full"
            >
              {isCodStart
                ? "Placing Order..."
                : "Cash on Delivery"}
            </Button>

            {/* =================================================
                ESEWA
            ================================================= */}

            <Button
              onClick={
                handleInitiateEsewaPayment
              }
              disabled={
                isEsewaPaymentStart ||
                isCodStart
              }
              className="w-full"
            >
              {isEsewaPaymentStart
                ? "Processing eSewa Payment..."
                : "Pay with eSewa"}
            </Button>

          </div>

        </div>
      </div>
    </div>
  );
}

export default ShoppingCheckout;