import { useSelector } from "react-redux";

import { Badge } from "../ui/badge";
import { DialogContent } from "../ui/dialog";
import { Label } from "../ui/label";
import { Separator } from "../ui/separator";


// ======================================================
// DATE FORMATTER
// ======================================================

function formatDate(date) {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleString("en-NP", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}


// ======================================================
// ORDER STATUS STYLE
// ======================================================

function getOrderStatusClass(status) {
  switch (status) {
    case "confirmed":
      return "bg-green-600 hover:bg-green-600";

    case "processing":
      return "bg-blue-600 hover:bg-blue-600";

    case "shipped":
      return "bg-purple-600 hover:bg-purple-600";

    case "out_for_delivery":
      return "bg-orange-500 hover:bg-orange-500";

    case "delivered":
      return "bg-green-700 hover:bg-green-700";

    case "cancelled":
      return "bg-red-600 hover:bg-red-600";

    case "pending":
    default:
      return "bg-gray-600 hover:bg-gray-600";
  }
}


// ======================================================
// PAYMENT STATUS STYLE
// ======================================================

function getPaymentStatusClass(status) {
  switch (status) {
    case "paid":
      return "bg-green-600 hover:bg-green-600";

    case "failed":
      return "bg-red-600 hover:bg-red-600";

    case "refunded":
      return "bg-purple-600 hover:bg-purple-600";

    case "pending":
    default:
      return "bg-orange-500 hover:bg-orange-500";
  }
}


// ======================================================
// COMPONENT
// ======================================================

function ShoppingOrderDetailsView({
  orderDetails,
}) {
  const { user } = useSelector(
    (state) => state.auth
  );


  if (!orderDetails) {
    return null;
  }


  return (
    <DialogContent className="sm:max-w-[650px] max-h-[90vh] overflow-y-auto">

      <div className="grid gap-6 pt-4">

        {/* ==================================================
            ORDER SUMMARY
        ================================================== */}

        <div className="grid gap-3">

          <h3 className="text-lg font-bold">
            Order Summary
          </h3>


          <div className="flex items-center justify-between">
            <p className="font-medium">
              Order ID
            </p>

            <Label className="font-mono text-xs">
              {orderDetails?._id}
            </Label>
          </div>


          <div className="flex items-center justify-between">
            <p className="font-medium">
              Order Date
            </p>

            <Label>
              {formatDate(
                orderDetails?.orderDate
              )}
            </Label>
          </div>


          <div className="flex items-center justify-between">
            <p className="font-medium">
              Order Status
            </p>

            <Badge
              className={`capitalize ${getOrderStatusClass(
                orderDetails?.orderStatus
              )}`}
            >
              {(
                orderDetails?.orderStatus ||
                "pending"
              ).replaceAll("_", " ")}
            </Badge>
          </div>

        </div>


        <Separator />


        {/* ==================================================
            PAYMENT INFORMATION
        ================================================== */}

        <div className="grid gap-3">

          <h3 className="text-lg font-bold">
            Payment Information
          </h3>


          <div className="flex items-center justify-between">
            <p className="font-medium">
              Payment Method
            </p>

            <Label className="capitalize">
              {orderDetails?.paymentMethod ||
                "N/A"}
            </Label>
          </div>


          <div className="flex items-center justify-between">
            <p className="font-medium">
              Payment Status
            </p>

            <Badge
              className={`capitalize ${getPaymentStatusClass(
                orderDetails?.paymentStatus
              )}`}
            >
              {orderDetails?.paymentStatus ||
                "pending"}
            </Badge>
          </div>


          {/* eSewa-specific information */}

          {orderDetails?.paymentMethod ===
            "esewa" && (
            <>

              <div className="flex items-center justify-between gap-4">
                <p className="font-medium">
                  Transaction
                </p>

                <Label className="font-mono text-xs break-all text-right">
                  {orderDetails?.transactionUuid ||
                    "N/A"}
                </Label>
              </div>


              {orderDetails?.paymentId && (
                <div className="flex items-center justify-between gap-4">
                  <p className="font-medium">
                    Payment ID
                  </p>

                  <Label className="font-mono text-xs break-all text-right">
                    {orderDetails.paymentId}
                  </Label>
                </div>
              )}

            </>
          )}

        </div>


        <Separator />


        {/* ==================================================
            ORDER ITEMS
        ================================================== */}

        <div className="grid gap-4">

          <div className="font-bold text-lg">
            Order Items
          </div>


          <div className="grid gap-3">

            {orderDetails?.cartItems?.map(
              (item, index) => (
                <div
                  key={
                    item?.productId ||
                    `${item?.title}-${index}`
                  }
                  className="flex items-center gap-3 rounded-lg border p-3"
                >

                  {/* PRODUCT IMAGE */}

                  {item?.image ? (
                    <img
                      src={item.image}
                      alt={item?.title || "Product"}
                      className="h-16 w-16 rounded-md object-cover"
                    />
                  ) : (
                    <div className="h-16 w-16 rounded-md bg-muted" />
                  )}


                  {/* PRODUCT INFO */}

                  <div className="flex-1">

                    <p className="font-semibold">
                      {item?.title}
                    </p>

                    <p className="text-sm text-muted-foreground">
                      Quantity:{" "}
                      {item?.quantity || 0}
                    </p>

                  </div>


                  {/* PRICE */}

                  <div className="text-right">

                    <p className="font-semibold">
                      $
                      {Number(
                        item?.price || 0
                      ).toFixed(2)}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      × {item?.quantity || 0}
                    </p>

                  </div>

                </div>
              )
            )}

          </div>


          {/* TOTAL */}

          <div className="flex justify-between border-t pt-4">

            <span className="font-bold">
              Total
            </span>

            <span className="font-bold">
              $
              {Number(
                orderDetails?.totalAmount || 0
              ).toFixed(2)}
            </span>

          </div>


          {/* NPR TOTAL */}

          {orderDetails?.paymentMethod ===
            "esewa" &&
            orderDetails?.totalAmountNpr > 0 && (
              <div className="flex justify-between">

                <span className="font-medium">
                  eSewa Amount
                </span>

                <span className="font-bold">
                  NPR{" "}
                  {Number(
                    orderDetails.totalAmountNpr
                  ).toLocaleString("en-NP")}
                </span>

              </div>
            )}

        </div>


        <Separator />


        {/* ==================================================
            DELIVERY INFORMATION
        ================================================== */}

        <div className="grid gap-4">

          <div className="font-bold text-lg">
            Delivery Information
          </div>


          <div className="grid gap-1 text-muted-foreground">

            <span className="font-medium text-foreground">
              {user?.userName ||
                "Customer"}
            </span>

            <span>
              {orderDetails?.addressInfo
                ?.address || "N/A"}
            </span>

            <span>
              {orderDetails?.addressInfo
                ?.city || "N/A"}
            </span>

            <span>
              {orderDetails?.addressInfo
                ?.pincode || "N/A"}
            </span>

            <span>
              Phone:{" "}
              {orderDetails?.addressInfo
                ?.phone || "N/A"}
            </span>

            {orderDetails?.addressInfo
              ?.notes && (
              <span>
                Notes:{" "}
                {orderDetails.addressInfo.notes}
              </span>
            )}

          </div>

        </div>


        {/* ==================================================
            DELIVERY STATUS
        ================================================== */}

        {orderDetails?.deliveryStatus && (
          <>
            <Separator />

            <div className="flex items-center justify-between">

              <span className="font-medium">
                Delivery Status
              </span>

              <Badge className="capitalize">
                {orderDetails.deliveryStatus.replaceAll(
                  "_",
                  " "
                )}
              </Badge>

            </div>
          </>
        )}

      </div>

    </DialogContent>
  );
}

export default ShoppingOrderDetailsView;