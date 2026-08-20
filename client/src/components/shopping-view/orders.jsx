import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";

import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../ui/card";

import { Dialog } from "../ui/dialog";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";

import { Badge } from "../ui/badge";

import ShoppingOrderDetailsView from "./order-details";

import {
  getAllOrdersByUserId,
  getOrderDetails,
  resetOrderDetails,
} from "@/store/shop/order-slice";


// ======================================================
// DATE FORMATTER
// ======================================================

function formatDate(date) {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleDateString("en-NP", {
    year: "numeric",
    month: "short",
    day: "numeric",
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
// COMPONENT
// ======================================================

function ShoppingOrders() {
  const [openDetailsDialog, setOpenDetailsDialog] =
    useState(false);

  const dispatch = useDispatch();

  const { user } = useSelector(
    (state) => state.auth
  );

  const {
    orderList,
    orderDetails,
    isLoading,
    error,
  } = useSelector(
    (state) => state.shopOrder
  );


  // ====================================================
  // FETCH USER ORDERS
  // ====================================================

  useEffect(() => {
    if (user?.id) {
      dispatch(
        getAllOrdersByUserId(user.id)
      );
    }
  }, [dispatch, user?.id]);


  // ====================================================
  // OPEN DETAILS WHEN DATA ARRIVES
  // ====================================================

  useEffect(() => {
    if (orderDetails) {
      setOpenDetailsDialog(true);
    }
  }, [orderDetails]);


  // ====================================================
  // FETCH ORDER DETAILS
  // ====================================================

  function handleFetchOrderDetails(orderId) {
    if (!orderId) return;

    dispatch(
      getOrderDetails(orderId)
    );
  }


  // ====================================================
  // CLOSE DETAILS
  // ====================================================

  function handleCloseDetails() {
    setOpenDetailsDialog(false);

    dispatch(
      resetOrderDetails()
    );
  }


  // ====================================================
  // LOADING
  // ====================================================

  if (isLoading && !orderList.length) {
    return (
      <Card>
        <CardContent className="py-10 text-center">
          <p className="text-muted-foreground">
            Loading your orders...
          </p>
        </CardContent>
      </Card>
    );
  }


  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>
            Order History
          </CardTitle>
        </CardHeader>

        <CardContent>

          {/* ==========================================
              ERROR
          ========================================== */}

          {error && (
            <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-600">
              {error}
            </div>
          )}


          {/* ==========================================
              NO ORDERS
          ========================================== */}

          {!isLoading &&
            (!orderList ||
              orderList.length === 0) && (
              <div className="py-10 text-center">
                <p className="text-muted-foreground">
                  You have no orders yet.
                </p>
              </div>
            )}


          {/* ==========================================
              ORDER TABLE
          ========================================== */}

          {orderList &&
            orderList.length > 0 && (
              <div className="overflow-x-auto">

                <Table>

                  <TableHeader>
                    <TableRow>

                      <TableHead>
                        Order ID
                      </TableHead>

                      <TableHead>
                        Date
                      </TableHead>

                      <TableHead>
                        Status
                      </TableHead>

                      <TableHead>
                        Payment
                      </TableHead>

                      <TableHead>
                        Amount
                      </TableHead>

                      <TableHead className="text-right">
                        Details
                      </TableHead>

                    </TableRow>
                  </TableHeader>


                  <TableBody>

                    {orderList.map(
                      (orderItem) => (
                        <TableRow
                          key={orderItem?._id}
                        >

                          {/* ORDER ID */}

                          <TableCell>
                            <span className="font-medium">
                              #
                              {orderItem?._id
                                ?.slice(-8)
                                .toUpperCase()}
                            </span>
                          </TableCell>


                          {/* DATE */}

                          <TableCell>
                            {formatDate(
                              orderItem?.orderDate
                            )}
                          </TableCell>


                          {/* ORDER STATUS */}

                          <TableCell>

                            <Badge
                              className={`capitalize ${getOrderStatusClass(
                                orderItem?.orderStatus
                              )}`}
                            >
                              {(
                                orderItem?.orderStatus ||
                                "pending"
                              )
                                .replaceAll(
                                  "_",
                                  " "
                                )}
                            </Badge>

                          </TableCell>


                          {/* PAYMENT */}

                          <TableCell>

                            <div className="flex flex-col gap-1">

                              <span className="capitalize font-medium">
                                {
                                  orderItem?.paymentMethod ||
                                  "N/A"
                                }
                              </span>

                              <span className="text-xs text-muted-foreground capitalize">
                                {
                                  orderItem?.paymentStatus ||
                                  "pending"
                                }
                              </span>

                            </div>

                          </TableCell>


                          {/* AMOUNT */}

                          <TableCell>

                            {orderItem?.paymentMethod ===
                              "esewa" &&
                            orderItem?.totalAmountNpr ? (
                              <div className="flex flex-col">

                                <span className="font-semibold">
                                  NPR{" "}
                                  {Number(
                                    orderItem.totalAmountNpr
                                  ).toLocaleString(
                                    "en-NP"
                                  )}
                                </span>

                                <span className="text-xs text-muted-foreground">
                                  Original: $
                                  {Number(
                                    orderItem?.totalAmount ||
                                      0
                                  ).toFixed(2)}
                                </span>

                              </div>
                            ) : (
                              <span className="font-semibold">
                                $
                                {Number(
                                  orderItem?.totalAmount ||
                                    0
                                ).toFixed(2)}
                              </span>
                            )}

                          </TableCell>


                          {/* DETAILS */}

                          <TableCell className="text-right">

                            <Button
                              size="sm"
                              variant="outline"
                              disabled={isLoading}
                              onClick={() =>
                                handleFetchOrderDetails(
                                  orderItem?._id
                                )
                              }
                            >
                              View Details
                            </Button>

                          </TableCell>

                        </TableRow>
                      )
                    )}

                  </TableBody>

                </Table>

              </div>
            )}

        </CardContent>
      </Card>


      {/* ================================================
          SINGLE ORDER DETAILS DIALOG
      ================================================= */}

      <Dialog
        open={openDetailsDialog}
        onOpenChange={(open) => {
          if (!open) {
            handleCloseDetails();
          }
        }}
      >

        {orderDetails && (
          <ShoppingOrderDetailsView
            orderDetails={orderDetails}
          />
        )}

      </Dialog>

    </>
  );
}

export default ShoppingOrders;