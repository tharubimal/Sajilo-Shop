import {
  Card,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  verifyEsewaPayment,
} from "@/store/shop/order-slice";

import { useEffect, useRef } from "react";
import { useDispatch } from "react-redux";
import { useLocation } from "react-router-dom";

function EsewaReturnPage() {
  const dispatch = useDispatch();
  const location = useLocation();

  const verificationStarted = useRef(false);

  useEffect(() => {
    // Prevent duplicate verification
    // in React StrictMode/development.
    if (verificationStarted.current) {
      return;
    }

    verificationStarted.current = true;

    const verifyPayment = async () => {
      try {
        // ==========================================
        // GET ESEWA RESPONSE DATA
        // ==========================================

        const params = new URLSearchParams(
          location.search
        );

        const data = params.get("data");

        if (!data) {
          console.error(
            "eSewa response data is missing"
          );

          sessionStorage.removeItem(
            "currentOrderId"
          );

          window.location.href =
            "/shop/checkout";

          return;
        }

        // ==========================================
        // GET ORDER ID
        // ==========================================

        const orderId =
          sessionStorage.getItem(
            "currentOrderId"
          );

        if (!orderId) {
          console.error(
            "Order ID is missing"
          );

          window.location.href =
            "/shop/checkout";

          return;
        }

        console.log(
          "Verifying eSewa payment..."
        );

        console.log(
          "Order ID:",
          orderId
        );

        // ==========================================
        // VERIFY PAYMENT
        // ==========================================

        const result =
          await dispatch(
            verifyEsewaPayment({
              data,
              orderId,
            })
          );

        console.log(
          "eSewa verification result:",
          result
        );

        // ==========================================
        // PAYMENT SUCCESS
        // ==========================================

        if (
          result?.payload?.success
        ) {
          sessionStorage.removeItem(
            "currentOrderId"
          );

          window.location.href =
            "/shop/payment-success";

          return;
        }

        // ==========================================
        // PAYMENT FAILED
        // ==========================================

        sessionStorage.removeItem(
          "currentOrderId"
        );

        window.location.href =
          "/shop/checkout";

      } catch (error) {
        console.error(
          "eSewa return error:",
          error
        );

        sessionStorage.removeItem(
          "currentOrderId"
        );

        window.location.href =
          "/shop/checkout";
      }
    };

    verifyPayment();
  }, [dispatch, location.search]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-5">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>
            Processing Payment...
          </CardTitle>

          <p className="mt-2 text-sm text-muted-foreground">
            Please wait while we verify your eSewa payment.
          </p>
        </CardHeader>
      </Card>
    </div>
  );
}

export default EsewaReturnPage;