import { useState } from "react";

import CommonForm from "../common/form";
import { DialogContent } from "../ui/dialog";
import { Label } from "../ui/label";
import { Separator } from "../ui/separator";
import { Badge } from "../ui/badge";

import { useDispatch } from "react-redux";

import {
  getAllOrdersForAdmin,
  getOrderDetailsForAdmin,
  updateOrderStatus,
} from "@/store/admin/order-slice";

import { useToast } from "../ui/use-toast";

// =====================================================
// INITIAL FORM
// =====================================================

const initialFormData = {
  status: "",
};

// =====================================================
// ADMIN ORDER DETAILS
// =====================================================

function AdminOrderDetailsView({
  orderDetails,
}) {
  const [
    formData,
    setFormData,
  ] = useState(initialFormData);

  const dispatch =
    useDispatch();

  const { toast } =
    useToast();

  // ===================================================
  // SAFETY CHECK
  // ===================================================

  if (!orderDetails) {
    return null;
  }

  // ===================================================
  // UPDATE STATUS
  // ===================================================

  function handleUpdateStatus(event) {
    event.preventDefault();

    const { status } =
      formData;

    if (!status) {
      toast({
        title:
          "Please select an order status",

        variant:
          "destructive",
      });

      return;
    }

    dispatch(
      updateOrderStatus({
        id:
          orderDetails._id,

        orderStatus:
          status,
      })
    ).then((data) => {
      if (
        data?.payload?.success
      ) {
        dispatch(
          getOrderDetailsForAdmin(
            orderDetails._id
          )
        );

        dispatch(
          getAllOrdersForAdmin()
        );

        setFormData(
          initialFormData
        );

        toast({
          title:
            data?.payload?.message ||
            "Order status updated successfully",
        });
      } else {
        toast({
          title:
            data?.payload?.message ||
            "Failed to update order status",

          variant:
            "destructive",
        });
      }
    });
  }

  // ===================================================
  // STATUS COLOR
  // ===================================================

  function getStatusClass(
    status
  ) {
    switch (status) {
      case "confirmed":
        return "bg-green-600 hover:bg-green-600";

      case "processing":
        return "bg-blue-600 hover:bg-blue-600";

      case "shipped":
        return "bg-purple-600 hover:bg-purple-600";

      case "delivered":
        return "bg-emerald-600 hover:bg-emerald-600";

      case "cancelled":
      case "rejected":
        return "bg-red-600 hover:bg-red-600";

      case "pending":
      default:
        return "bg-gray-600 hover:bg-gray-600";
    }
  }

  // ===================================================
  // FORMAT NPR
  // ===================================================

  function formatNPR(amount) {
    return Number(
      amount || 0
    ).toLocaleString("en-NP");
  }

  // ===================================================
  // RENDER
  // ===================================================

  return (
    <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
      <div className="grid gap-6">

        {/* =========================================
            ORDER SUMMARY
        ========================================= */}

        <div className="grid gap-2">

          {/* Order ID */}

          <div className="flex mt-6 items-center justify-between gap-4">
            <p className="font-medium">
              Order ID
            </p>

            <Label className="text-right break-all">
              #{orderDetails._id}
            </Label>
          </div>

          {/* Order Date */}

          <div className="flex mt-2 items-center justify-between">
            <p className="font-medium">
              Order Date
            </p>

            <Label>
              {orderDetails.orderDate
                ? new Date(
                    orderDetails.orderDate
                  ).toLocaleDateString(
                    "en-CA"
                  )
                : "-"}
            </Label>
          </div>

          {/* Order Price */}

          <div className="flex mt-2 items-center justify-between">
            <p className="font-medium">
              Order Price
            </p>

            <Label className="font-semibold">
              NPR{" "}
              {formatNPR(
                orderDetails.totalAmount
              )}
            </Label>
          </div>

          {/* Payment Method */}

          <div className="flex mt-2 items-center justify-between">
            <p className="font-medium">
              Payment Method
            </p>

            <Label className="uppercase">
              {orderDetails.paymentMethod ||
                "cod"}
            </Label>
          </div>

          {/* Payment Status */}

          <div className="flex mt-2 items-center justify-between">
            <p className="font-medium">
              Payment Status
            </p>

            <Badge
              variant="outline"
              className="capitalize"
            >
              {orderDetails.paymentStatus ||
                "pending"}
            </Badge>
          </div>

          {/* Order Status */}

          <div className="flex mt-2 items-center justify-between">
            <p className="font-medium">
              Order Status
            </p>

            <Badge
              className={`py-1 px-3 capitalize ${getStatusClass(
                orderDetails.orderStatus
              )}`}
            >
              {orderDetails.orderStatus ||
                "pending"}
            </Badge>
          </div>
        </div>

        <Separator />

        {/* =========================================
            ORDER ITEMS
        ========================================= */}

        <div className="grid gap-4">

          <div className="font-medium">
            Order Details
          </div>

          <ul className="grid gap-3">

            {orderDetails.cartItems?.length >
            0 ? (
              orderDetails.cartItems.map(
                (
                  item,
                  index
                ) => (
                  <li
                    key={
                      item?.productId ||
                      index
                    }
                    className="rounded-md border p-3"
                  >

                    <div className="flex items-center justify-between gap-3">

                      <div className="font-medium">
                        {item?.title ||
                          "Product"}
                      </div>

                      <div>
                        Qty:{" "}
                        {item?.quantity ||
                          0}
                      </div>

                    </div>

                    <div className="mt-2 flex items-center justify-between text-sm text-muted-foreground">

                      <span>
                        Unit Price: NPR{" "}
                        {formatNPR(
                          item?.price
                        )}
                      </span>

                      <span>
                        Total: NPR{" "}
                        {formatNPR(
                          item?.itemTotal
                        )}
                      </span>

                    </div>

                  </li>
                )
              )
            ) : (
              <li className="text-sm text-muted-foreground">
                No order items found.
              </li>
            )}

          </ul>

        </div>

        {/* =========================================
            TOTAL
        ========================================= */}

        <div className="flex justify-between border-t pt-4 text-lg font-bold">
          <span>
            Total
          </span>

          <span>
            NPR{" "}
            {formatNPR(
              orderDetails.totalAmount
            )}
          </span>
        </div>

        <Separator />

        {/* =========================================
            SHIPPING INFORMATION
        ========================================= */}

        <div className="grid gap-4">

          <div className="font-medium">
            Shipping Info
          </div>

          <div className="grid gap-1 text-muted-foreground">

            <span>
              <strong className="text-foreground">
                Customer:
              </strong>{" "}
              {orderDetails.userId
                ?.userName ||
                "N/A"}
            </span>

            <span>
              <strong className="text-foreground">
                Email:
              </strong>{" "}
              {orderDetails.userId
                ?.email ||
                "N/A"}
            </span>

            <span>
              <strong className="text-foreground">
                Address:
              </strong>{" "}
              {orderDetails
                .addressInfo
                ?.address ||
                "N/A"}
            </span>

            <span>
              <strong className="text-foreground">
                City:
              </strong>{" "}
              {orderDetails
                .addressInfo
                ?.city ||
                "N/A"}
            </span>

            <span>
              <strong className="text-foreground">
                Pincode:
              </strong>{" "}
              {orderDetails
                .addressInfo
                ?.pincode ||
                "N/A"}
            </span>

            <span>
              <strong className="text-foreground">
                Phone:
              </strong>{" "}
              {orderDetails
                .addressInfo
                ?.phone ||
                "N/A"}
            </span>

            {orderDetails
              .addressInfo
              ?.notes && (
              <span>
                <strong className="text-foreground">
                  Notes:
                </strong>{" "}
                {
                  orderDetails
                    .addressInfo
                    .notes
                }
              </span>
            )}

          </div>
        </div>

        <Separator />

        {/* =========================================
            UPDATE STATUS
        ========================================= */}

        <div>

          <CommonForm
            formControls={[
              {
                label:
                  "Order Status",

                name:
                  "status",

                componentType:
                  "select",

                options: [
                  {
                    id: "pending",
                    label: "Pending",
                  },
                  {
                    id: "confirmed",
                    label: "Confirmed",
                  },
                  {
                    id: "processing",
                    label: "Processing",
                  },
                  {
                    id: "shipped",
                    label: "Shipped",
                  },
                  {
                    id: "delivered",
                    label: "Delivered",
                  },
                  {
                    id: "cancelled",
                    label: "Cancelled",
                  },
                  {
                    id: "rejected",
                    label: "Rejected",
                  },
                ],
              },
            ]}

            formData={
              formData
            }

            setFormData={
              setFormData
            }

            buttonText="Update Order Status"

            onSubmit={
              handleUpdateStatus
            }
          />

        </div>

      </div>
    </DialogContent>
  );
}

export default AdminOrderDetailsView;