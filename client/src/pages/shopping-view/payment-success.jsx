import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CheckCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

function PaymentSuccessPage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[70vh] items-center justify-center p-5">
      <Card className="w-full max-w-lg text-center shadow-lg">
        <CardHeader className="items-center">
          <CheckCircle className="mb-4 h-20 w-20 text-green-600" />

          <CardTitle className="text-3xl">
            Order Placed Successfully!
          </CardTitle>
        </CardHeader>

        <CardContent>
          <p className="text-muted-foreground">
            Thank you for your order. Your order has been
            successfully placed.
          </p>

          <p className="mt-2 text-sm text-muted-foreground">
            If you selected Cash on Delivery, payment will be
            collected when your order is delivered.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Button
              onClick={() => navigate("/shop/account")}
            >
              View Orders
            </Button>

            <Button
              variant="outline"
              onClick={() => navigate("/shop/home")}
            >
              Continue Shopping
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default PaymentSuccessPage;