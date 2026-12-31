import { useEffect, useMemo, useState } from "react";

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

import { Input } from "../ui/input";

import AdminOrderDetailsView from "./order-details";

import { useDispatch, useSelector } from "react-redux";

import {
  getAllOrdersForAdmin,
  getOrderDetailsForAdmin,
  resetOrderDetails,
} from "@/store/admin/order-slice";

import { Badge } from "../ui/badge";

function AdminOrdersView() {
  const [openDetailsDialog, setOpenDetailsDialog] =
    useState(false);

  const [searchTerm, setSearchTerm] =
    useState("");

  const {
    orderList,
    orderDetails,
    isLoading,
  } = useSelector(
    (state) => state.adminOrder
  );

  const dispatch = useDispatch();

  // =====================================================
  // FETCH ALL ORDERS
  // =====================================================

  useEffect(() => {
    dispatch(getAllOrdersForAdmin());
  }, [dispatch]);

  // =====================================================
  // DEBUG ORDER DATA
  // =====================================================

  useEffect(() => {
    if (Array.isArray(orderList)) {
      console.log(
        "========== ADMIN ORDERS =========="
      );

      orderList.forEach((order) => {
        console.log({
          id: order?._id,
          idLength: String(order?._id || "").length,
          amount: order?.totalAmount,
          status: order?.orderStatus,
          payment: order?.paymentMethod,
        });
      });

      console.log(
        "=================================="
      );
    }
  }, [orderList]);

  // =====================================================
  // SEARCH ORDERS
  // =====================================================

  const filteredOrders = useMemo(() => {
    if (!Array.isArray(orderList)) {
      return [];
    }

    const search = searchTerm
      .trim()
      .toLowerCase()
      .replace(/^#/, "");

      console.log("SEARCH VALUE:", search);
console.log(
  "ALL ORDER IDS:",
  orderList.map((order) => String(order?._id))
);

    // Empty search
    if (!search) {
      return orderList;
    }

    return orderList.filter((order) => {
      // -----------------------------------------------
      // ORDER ID
      // -----------------------------------------------

      const orderId = String(
        order?._id ?? ""
      )
        .trim()
        .toLowerCase()
        .replace(/^#/, "");

      // -----------------------------------------------
      // PRICE
      // -----------------------------------------------

      const totalAmount = String(
        order?.totalAmount ?? ""
      )
        .trim()
        .toLowerCase();

      const totalAmountNpr = String(
        order?.totalAmountNpr ?? ""
      )
        .trim()
        .toLowerCase();

      // -----------------------------------------------
      // STATUS
      // -----------------------------------------------

      const orderStatus = String(
        order?.orderStatus ?? ""
      ).toLowerCase();

      // -----------------------------------------------
      // PAYMENT
      // -----------------------------------------------

      const paymentMethod = String(
        order?.paymentMethod ?? ""
      ).toLowerCase();

      const paymentStatus = String(
        order?.paymentStatus ?? ""
      ).toLowerCase();

      // -----------------------------------------------
      // CUSTOMER
      // -----------------------------------------------

      const customerName = String(
        order?.userId?.userName ?? ""
      ).toLowerCase();

      const customerEmail = String(
        order?.userId?.email ?? ""
      ).toLowerCase();

      // -----------------------------------------------
      // ADDRESS
      // -----------------------------------------------

      const phone = String(
        order?.addressInfo?.phone ?? ""
      ).toLowerCase();

      const address = String(
        order?.addressInfo?.address ?? ""
      ).toLowerCase();

      const city = String(
        order?.addressInfo?.city ?? ""
      ).toLowerCase();

      const pincode = String(
        order?.addressInfo?.pincode ?? ""
      ).toLowerCase();

      // -----------------------------------------------
      // DATE
      // -----------------------------------------------

      const orderDate = String(
        order?.orderDate ?? ""
      ).toLowerCase();

      // -----------------------------------------------
      // SEARCH
      // -----------------------------------------------

      return (
        orderId.includes(search) ||
        totalAmount.includes(search) ||
        totalAmountNpr.includes(search) ||
        orderStatus.includes(search) ||
        paymentMethod.includes(search) ||
        paymentStatus.includes(search) ||
        customerName.includes(search) ||
        customerEmail.includes(search) ||
        phone.includes(search) ||
        address.includes(search) ||
        city.includes(search) ||
        pincode.includes(search) ||
        orderDate.includes(search)
      );
    });
  }, [orderList, searchTerm]);

  // =====================================================
  // FETCH ORDER DETAILS
  // =====================================================

  function handleFetchOrderDetails(orderId) {
    if (!orderId) {
      return;
    }

    dispatch(
      getOrderDetailsForAdmin(orderId)
    );
  }

  // =====================================================
  // OPEN DETAILS DIALOG
  // =====================================================

  useEffect(() => {
    if (orderDetails) {
      setOpenDetailsDialog(true);
    }
  }, [orderDetails]);

  // =====================================================
  // CLOSE DETAILS DIALOG
  // =====================================================

  function handleCloseDialog() {
    setOpenDetailsDialog(false);

    dispatch(resetOrderDetails());
  }

  // =====================================================
  // STATUS COLOR
  // =====================================================

  function getStatusClass(status) {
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

  // =====================================================
  // CLEAR SEARCH
  // =====================================================

  function handleClearSearch() {
    setSearchTerm("");
  }

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <Card>
      {/* =================================================
          HEADER
      ================================================= */}

      <CardHeader>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <CardTitle>
            All Orders
          </CardTitle>

          <div className="flex w-full gap-2 sm:w-[400px]">
            <Input
              type="text"
              placeholder="Search order ID, price, status..."
              value={searchTerm}
              onChange={(event) =>
                setSearchTerm(
                  event.target.value
                )
              }
            />

            {searchTerm && (
              <Button
                type="button"
                variant="outline"
                onClick={handleClearSearch}
              >
                Clear
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* =================================================
            SEARCH RESULT INFO
        ================================================= */}

        <div className="mb-4 flex flex-col gap-1 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>
            Total orders:{" "}
            <strong>
              {orderList?.length || 0}
            </strong>
          </span>

          {searchTerm && (
            <span>
              Showing{" "}
              <strong>
                {filteredOrders.length}
              </strong>{" "}
              result(s)
            </span>
          )}
        </div>

        {/* =================================================
            LOADING
        ================================================= */}

        {isLoading ? (
          <div className="flex justify-center py-10">
            Loading orders...
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              {/* ===========================================
                  TABLE HEADER
              =========================================== */}

              <TableHeader>
                <TableRow>
                  <TableHead>
                    Order ID
                  </TableHead>

                  <TableHead>
                    Order Date
                  </TableHead>

                  <TableHead>
                    Order Status
                  </TableHead>

                  <TableHead>
                    Payment
                  </TableHead>

                  <TableHead>
                    Order Price
                  </TableHead>

                  <TableHead>
                    Details
                  </TableHead>
                </TableRow>
              </TableHeader>

              {/* ===========================================
                  TABLE BODY
              =========================================== */}

              <TableBody>
                {filteredOrders.length > 0 ? (
                  filteredOrders.map(
                    (orderItem) => (
                      <TableRow
                        key={orderItem._id}
                      >
                        {/* =============================
                            ORDER ID
                        ============================= */}

                        <TableCell className="font-mono text-xs">
                          #{orderItem?._id}
                        </TableCell>

                        {/* =============================
                            DATE
                        ============================= */}

                        <TableCell>
                          {orderItem?.orderDate
                            ? new Date(
                                orderItem.orderDate
                              ).toLocaleDateString(
                                "en-CA"
                              )
                            : "-"}
                        </TableCell>

                        {/* =============================
                            ORDER STATUS
                        ============================= */}

                        <TableCell>
                          <Badge
                            className={`px-3 py-1 capitalize ${getStatusClass(
                              orderItem?.orderStatus
                            )}`}
                          >
                            {orderItem?.orderStatus ||
                              "pending"}
                          </Badge>
                        </TableCell>

                        {/* =============================
                            PAYMENT
                        ============================= */}

                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium uppercase">
                              {orderItem?.paymentMethod ||
                                "COD"}
                            </span>

                            <span className="text-xs text-muted-foreground">
                              {orderItem?.paymentStatus ||
                                "pending"}
                            </span>
                          </div>
                        </TableCell>

                        {/* =============================
                            PRICE
                        ============================= */}

                        <TableCell className="font-medium">
                          NPR{" "}
                          {Number(
                            orderItem?.totalAmount ??
                              orderItem?.totalAmountNpr ??
                              0
                          ).toLocaleString(
                            "en-NP"
                          )}
                        </TableCell>

                        {/* =============================
                            DETAILS
                        ============================= */}

                        <TableCell>
                          <Button
                            size="sm"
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
                  )
                ) : (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="py-10 text-center"
                    >
                      {searchTerm ? (
                        <div>
                          <p className="font-medium">
                            No orders found
                          </p>

                          <p className="mt-1 text-sm text-muted-foreground">
                            No order matches "
                            {searchTerm}"
                          </p>
                        </div>
                      ) : (
                        "No orders found."
                      )}
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        )}

        {/* =================================================
            ORDER DETAILS DIALOG
        ================================================= */}

        <Dialog
          open={openDetailsDialog}
          onOpenChange={handleCloseDialog}
        >
          {orderDetails && (
            <AdminOrderDetailsView
              orderDetails={orderDetails}
            />
          )}
        </Dialog>
      </CardContent>
    </Card>
  );
}

export default AdminOrdersView;