import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/breadcrumb";
import { Separator } from "@/components/separator";
import { SidebarTrigger } from "@/components/sidebar";
import { Button } from "@/components/button";
import { Input } from "@/components/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/dialog";
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState, useRef } from "react"; // Import useRef
import toast from "react-hot-toast";
import apiCall from "@/config/apiCall";
import { useData } from "@/context/dataContext";
import ConfirmModal from "./confirmation-modal";
import useFunctions from "@/hooks/useFunction";
import { Bell, LogOut } from "lucide-react"; // Import Bell icon
import { cn } from "@/lib/utils";

export default function TopBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState("");
  const [reDefineQuantity, setReDefineQuantity] = useState("");
  const [orderData, setOrderData] = useState({});
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const {
    permissions,
    isSuper,
    showConfirm,
    setShowConfirm,
    setDeleteInfo,
    notifications,
    fetchNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    sesssionUser,
  } = useData();

  const { onConfirmDelete, handleLogout } = useFunctions();
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  let getDiscountAmount =
    orderData?.discount_type == "percentage"
      ? parseFloat(orderData?.discount_amount)
      : parseFloat(orderData?.discount_amount) || 0;

  let totalDiscountAmount = getDiscountAmount
    ? (parseFloat(orderData?.order_amount) / 100) * getDiscountAmount
    : 0;

  // for refunded items
  let activeSubTotalAmount = orderData?.orderDetails
    ?.filter((detail) => detail?.status == 1)
    .reduce(
      (prev, next) =>
        prev +
        parseFloat(next.sale_price) *
          (parseFloat(next.quantity) - next?.refund_quantity),
      0
    );

  let actualSubTotalAmount = orderData?.orderDetails
    ?.filter((detail) => detail?.status == 1)
    .reduce(
      (prev, next) =>
        prev + parseFloat(next.sale_price) * parseFloat(next.quantity),
      0
    );

  let totalQuantity = orderData?.orderDetails?.reduce(
    (prev, next) => prev + parseFloat(next.quantity),
    0
  );

  let singleItemTaxAmount = parseFloat(orderData?.tax_amount) / totalQuantity;

  let notActiveItemQuantity = orderData?.orderDetails
    ?.filter((detail) => detail?.refund_quantity > 0)
    .reduce((prev, next) => prev + next?.refund_quantity, 0);

  let notActiveDiscountPrice =
    orderData?.discount_type == "percentage"
      ? totalDiscountAmount / totalQuantity
      : getDiscountAmount / totalQuantity;

  const notificationRef = useRef(null);
  const toggleNotification = () => {
    setIsNotificationOpen(!isNotificationOpen);
    // if (!isNotificationOpen) {
    //   fetchNotifications();
    // }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);
  const posPermission = permissions?.find((role) => role?.name === "POS");

  // Check if current route is POS (cart page)
  const isPOSActive =
    location.pathname === "/cart" || location.pathname === "/opencash";

  const formatDate = (date) => {
    const options = {
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    };
    const formattedDate = new Intl.DateTimeFormat("en-US", options).format(
      date
    );

    const [month, day, year, time] = formattedDate.split(/[\s,]+/);

    return `${day}-${month.toUpperCase()}-${year} ${time}`;
  };

  useEffect(() => {
    const intervalId = setInterval(() => {
      setCurrentDate(new Date());
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    function handleClickOutside(event) {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setIsNotificationOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [notificationRef]);

  const formattedDate = formatDate(currentDate);

  const handleRefundSubmit = async () => {
    if (!referenceNumber.trim()) {
      toast.error("Please enter a reference number.");
      return;
    }

    const response = await apiCall(
      "get",
      `/pos/order/find_by_order_id?reference_no=${referenceNumber}`,
      {},
      {},
      { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
    );

    if (response.code === 200 && response.data) {
      setOrderData({
        ...response.data,
        orderDetails: response.data.orderDetails.map((item) => ({
          ...item,
          reDefine_quantity: "",
          refund_quantity:
            item?.refund?.reduce(
              (prev, next) => prev + parseInt(next.quantity),
              0
            ) || 0,
        })),
      });
    } else {
      toast.error("Order not found.");
      setOrderData(null);
    }
  };

  const handleRefundItem = async (item, i) => {
    if (!item?.reDefine_quantity) {
      toast.error("Please enter a quantity to refund.");
      return;
    }
    const getTotalQuantity = orderData?.orderDetails?.reduce(
      (prev, next) => prev + parseFloat(next.quantity),
      0
    );

    const eachItemTaxAmount =
      parseFloat(orderData.tax_amount) / getTotalQuantity;

    const singleItem = orderData?.orderDetails[i];

    const singleItemDiscountAmount =
      orderData?.discount_type == "percentage"
        ? totalDiscountAmount / getTotalQuantity
        : getDiscountAmount / getTotalQuantity;

    const payload = {
      amount: (
        parseFloat(singleItem.sale_price) * parseInt(item?.reDefine_quantity) -
        singleItemDiscountAmount * parseInt(item?.reDefine_quantity)
      ).toFixed(2),
      tax_amount: (
        eachItemTaxAmount * parseInt(item?.reDefine_quantity)
      ).toFixed(2),
      order_id: orderData.id,
      order_detail_id: item.id,
      date: new Date().toISOString().split("T")[0], // current date in YYYY-MM-DD
      branch_id: orderData.branch_id,
      user_id: orderData.user_id,
      quantity: parseInt(item?.reDefine_quantity),
    };

    try {
      const response = await apiCall(
        "post",
        "/pos/refund",
        payload,
        {},
        { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
      );

      if (response.code === 200) {
        toast.success(`Refund successful for item: ${item.sku}`);
        let duplicateOrder = { ...orderData };
        let duplicateDetails = duplicateOrder?.orderDetails?.map(
          (detail, index) => {
            if (
              duplicateOrder?.id === response?.data?.order_id &&
              detail?.id === response?.data?.order_detail_id
            ) {
              return {
                ...detail,
                refund_quantity: detail?.refund_quantity + 1 || 1,
                reDefine_quantity: "",
              };
            } else {
              return {
                ...detail,
                reDefine_quantity: "",
              };
            }
          }
        );
        setOrderData({
          ...orderData,
          orderDetails: duplicateDetails,
        });
      } else {
        toast.error(`Refund failed: ${response.message || "Unknown error"}`);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          "An error occurred while processing the refund."
      );
      // console.error("Refund error:", error);
    }
  };

  const unreadCount = notifications.filter((notif) => !notif.read).length;
  const onNotificationClick = (id) => {
    markNotificationRead(id);
  };

  const handleTodayClosing = async () => {
    try {
      const user = JSON.parse(sessionStorage.getItem("user"));
      const today = new Date().toISOString().split("T")[0];
      const branchId = user?.branch?.id;

      if (!branchId) {
        toast.error("Branch ID not found. Please refresh and try again.");
        return;
      }

      const response = await apiCall(
        "get",
        `/pos/order/daily_closing_report?branch_id=${branchId}&from_date=${today}`,
        {},
        {},
        { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
      );

      if (response.code === 200) {
        // console.log("Closing report data:", response.data);
        handleClosingPrint(response.data);
        toast.success("Daily closing report printed successfully!");
      } else {
        toast.error(response.message || "Failed to get closing report");
      }
    } catch (error) {
      console.error("Closing report error:", error);
      toast.error("Failed to generate closing report");
    }
  };

  const handleClosingPrint = (closingData: any) => {
    if (!window.electron) {
      console.error("Electron is not defined.");
      toast.error("Electron is not available.");
      return;
    }

    const user = JSON.parse(sessionStorage.getItem("user"));

    // Cash Sales
    const cashItemsToPrint =
      closingData?.cashSummary?.products?.map((item) => ({
        qty: item.total_quantity,
        item: item?.title,
        totalPrice: item.total_price.toFixed(2),
      })) || [];

    // Card Sales
    const cardItemsToPrint =
      closingData?.cardSummary?.products?.map((item) => ({
        qty: item.total_quantity,
        item: item?.title,
        totalPrice: item.total_price.toFixed(2),
      })) || [];

    // Dummy Refund Data
    // const refundItemsToPrint = [
    //   {
    //     qty: 1,
    //     item: "HOOD",
    //     totalPrice: "5000.00"
    //   }
    // ];

    const refundItemsToPrint = closingData?.refunds?.refund_details?.map(
      (item) => ({
        qty: item.total_quantity,
        item: item?.title,
        totalPrice: item.total_amount.toFixed(2),
      })
    );

    // Cash Totals
    const totalCashOrderAmount =
      closingData?.cashSummary?.totalCashOrderAmount || 0;
    const totalCashDiscountAmount =
      closingData?.cashSummary?.totalCashDiscountAmount || 0;
    const totalCashTaxAmount =
      closingData?.cashSummary?.totalCashTaxAmount || 0;
    const totalCashAfterDiscountAmount =
      closingData?.cashSummary?.totalCashAfterDiscountAmount || 0;

    // cash refund

    const totalCashRefunds = closingData?.refunds.totalCashRefund || 0;

    // Card Totals
    const totalCardOrderAmount =
      closingData?.cardSummary?.totalCardOrderAmount || 0;
    const totalCardDiscountAmount =
      closingData?.cardSummary?.totalCardDiscountAmount || 0;
    const totalCardTaxAmount =
      closingData?.cardSummary?.totalCardTaxAmount || 0;
    const totalCardAfterDiscountAmount =
      closingData?.cardSummary?.totalCardAfterDiscountAmount || 0;

    // Grand Total (Cash + Card After Discount)
    const totalNetAmount =
      totalCashAfterDiscountAmount + totalCardAfterDiscountAmount;

    try {
      window.electron.printClosingSummary({
        cashSales: cashItemsToPrint,
        cardSales: cardItemsToPrint,
        refunds: refundItemsToPrint,

        // Totals
        totalCashOrderAmount,
        totalCashDiscountAmount,
        totalCashTaxAmount,
        totalCashAfterDiscountAmount,

        totalCardOrderAmount,
        totalCardDiscountAmount,
        totalCardTaxAmount,
        totalCardAfterDiscountAmount,
        totalCashRefunds,
        totalNetAmount,

        // Total expense amount
        totalExpenseAmount:
          closingData?.findExpense[0]?.expense_total_charges || 0,

        // Business Info
        branch_name: user?.branch?.title,
        company_name: user?.branch?.company_name,
        address: user?.branch?.address,
        phone_number: user?.branch?.contact_no,
        business_url: user?.business?.web_url,
        reference_no: closingData?.reference_no || "N/A",

        printerSetting: { port: 9100, IP: "192.168.18.100" },
      });
    } catch (error) {
      console.error("Print error:", error);
      toast.error("Failed to print receipt.");
    }
  };

  return (
    <header className="bg-[#f5f5f5] flex h-14 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-[[data-collapsible=icon]]/sidebar-wrapper:h-12">
      <div className="flex flex-1 items-center gap-2 px-4">
        <SidebarTrigger />
        {/* <Separator orientation="vertical" className="mr-2 h-4" /> */}
        {/* <Breadcrumb className="line-clamp-1">
            <BreadcrumbList>
              <BreadcrumbItem className="hidden md:block">
                <BreadcrumbLink href="#">Dashboard</BreadcrumbLink>
              </BreadcrumbItem>
              <BreadcrumbSeparator className="hidden md:block" />
              <BreadcrumbItem>
                <BreadcrumbPage>Home</BreadcrumbPage>
              </BreadcrumbItem>
            </BreadcrumbList>
          </Breadcrumb> */}
      </div>
      <ConfirmModal
        show={showConfirm}
        onConfirm={onConfirmDelete}
        onCancel={() => {
          setShowConfirm(false);
          setDeleteInfo(null);
        }}
        message={`Are you sure you want to delete ?`}
      />

      {/* Logout Confirmation Modal */}
      <ConfirmModal
        show={showLogoutConfirm}
        onConfirm={() => {
          setShowLogoutConfirm(false);
          handleLogout("post", "/backend/logout", "/");
        }}
        onCancel={() => setShowLogoutConfirm(false)}
        message="Are you sure you want to log out?"
      />

      <div className="ml-auto px-3">
        <div className="flex items-center gap-2 text-sm">
          {((posPermission?.status && posPermission?.permission?.read) ||
            isSuper) && (
            <Button
              onClick={() => navigate("/cart")}
              className="text-white bg-blue-500 hover:bg-secondary"
            >
              POS
            </Button>
          )}
          {(isPOSActive || isSuper) && (
            <Button
              onClick={handleTodayClosing}
              className="text-white bg-red-500 hover:bg-secondary"
            >
              Closing
            </Button>
          )}
          {(isPOSActive || isSuper) && (
            <Button
              onClick={() => setShowRefundModal(true)}
              className="text-white bg-orange-500 hover:bg-secondary"
            >
              Refund
            </Button>
          )}

          {(isPOSActive || isSuper) && (
            <Button
              onClick={() => navigate("/opencash")}
              className="text-white bg-secondary"
            >
              OPEN CASH TERMINAL
            </Button>
          )}

          <Button className="text-white hover:bg-secondary w-[160px]">
            {formattedDate}
          </Button>

          {isPOSActive && !isSuper && (
            <Button
              onClick={() => setShowLogoutConfirm(true)}
              className="text-white bg-red-500 hover:bg-red-600 flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          )}

          {(isPOSActive || isSuper) && (
            <div className="relative" ref={notificationRef}>
              <Button
                onClick={toggleNotification}
                className="relative text-orange-600 bg-white hover:bg-white flex items-center justify-center"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span
                    className="absolute top-[2px] right-[6px] inline-flex items-center justify-center px-1 py-0.5 text-xs font-bold leading-none text-white bg-red-600 rounded-full transform translate-x-1/2 -translate-y-1/2"
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Button>

              {isNotificationOpen && (
                <div
                  className={cn(
                    "absolute right-0 mt-2 w-80 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 focus:outline-none z-[99999]",
                    isNotificationOpen ? "block" : "hidden"
                  )}
                  role="menu"
                  aria-orientation="vertical"
                  aria-labelledby="menu-button"
                  tabIndex="-1"
                >
                  <div className="flex items-center justify-between px-4 py-2 border-b">
                    <span className="font-semibold text-gray-700">
                      Notifications
                    </span>
                    {unreadCount > 0 && (
                      <button
                        onClick={() => markAllNotificationsRead()}
                        className="text-sm text-primary hover:underline focus:outline-none"
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>
                  <div className="py-1" role="none">
                    {notifications.length === 0 && (
                      <div className="px-4 py-2 text-sm text-gray-500">
                        No notifications
                      </div>
                    )}
                    {notifications.map((notification) => (
                      <div
                        key={notification.id}
                        onClick={() => onNotificationClick(notification.id)}
                        className={cn(
                          "cursor-pointer block px-4 py-2 text-sm hover:bg-gray-100 focus:bg-gray-100 focus:outline-none",
                          !notification.read
                            ? "bg-gray-100 font-semibold text-gray-900"
                            : "text-gray-600"
                        )}
                        role="menuitem"
                        tabIndex={-1}
                        id={`menu-item-${notification.id}`}
                      >
                        {notification.remainQuantity === 0 ? (
                          <span className="text-red-600">
                            {notification.purchase_detail.sku} Out of Stock
                          </span>
                        ) : (
                          <div>
                            {notification.purchase_detail.sku} remaining
                            quantity {notification.remainQuantity}
                          </div>
                        )}
                        {/* <div className="text-xs text-gray-500">
                        {notification.time}
                      </div> */}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Refund Modal */}
      <Dialog open={showRefundModal} onOpenChange={setShowRefundModal}>
        <DialogContent className="sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>Refund Order</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <label className="text-sm font-medium">Reference Number</label>
            <Input
              value={referenceNumber}
              onChange={(e) => setReferenceNumber(e.target.value)}
              placeholder="Enter reference number"
            />
            <Button
              onClick={handleRefundSubmit}
              className="bg-primary text-white w-fit"
            >
              Search
            </Button>
          </div>

          {Object.keys(orderData).length > 0 && (
            <div className="overflow-x-auto mt-4">
              <h3 className="font-semibold text-lg mb-2">Order Details</h3>
              <table className="min-w-full text-sm text-left border">
                <thead className="bg-gray-100 text-gray-700">
                  <tr>
                    <th className="px-4 py-2 border">Product</th>
                    <th className="px-4 py-2 border">Variation / Color</th>
                    <th className="px-4 py-2 border">Quantity</th>
                    <th className="px-4 py-2 border">Sale Price</th>
                    <th className="px-4 py-2 border">Discount Price</th>
                    <th className="px-4 py-2 border">Total Amount</th>
                    <th className="px-4 py-2 border">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {orderData?.orderDetails?.map((item, index) => {
                    const variationData =
                      JSON.parse(item.variation_ids)?.[0] || {};

                    const colorTitle =
                      item.purchase_detail.product.productColors?.find(
                        (color) => color.id === variationData.color_id
                      )?.title;

                    const sizeTitle =
                      item.purchase_detail.product.productVariations?.find(
                        (variation) =>
                          variation.id == variationData.variation_id
                      )?.title;

                    const productName =
                      item.purchase_detail?.product?.title || "—";

                    const discountAmount =
                      orderData?.discount_type === "percentage" &&
                      orderData?.discount_amount
                        ? (parseFloat(item.sale_price) / 100) *
                          parseFloat(orderData?.discount_amount)
                        : parseFloat(orderData?.discount_amount) /
                          totalQuantity;

                    const actualAmount = discountAmount
                      ? parseFloat(item.sale_price) - discountAmount
                      : parseFloat(item.sale_price);

                    return (
                      <tr key={item.id} className="border-t">
                        <td className="px-4 py-2 border">{productName}</td>
                        <td className="px-4 py-2 border">
                          {sizeTitle} / {colorTitle}
                        </td>
                        <td className="px-4 py-2 border">
                          {item.refund_quantity > 0 && (
                            <div className="text-[11px] text-red-700 font-semibold">
                              {item.refund_quantity} quantity are refunded
                            </div>
                          )}
                          {item.quantity - item.refund_quantity}
                        </td>
                        <td className="px-4 py-2 border">{item.sale_price}</td>
                        {discountAmount ? (
                          <td className="px-4 py-2 border">
                            {(
                              discountAmount *
                              (parseFloat(item.quantity) - item.refund_quantity)
                            )?.toFixed(2)}
                          </td>
                        ) : null}
                        <td className="px-4 py-2 border">
                          {(
                            actualAmount *
                            (parseFloat(item.quantity) - item.refund_quantity)
                          )
                            // + parseFloat(orderData.tax_amount)
                            .toFixed(2)}
                        </td>
                        <td className="px-4 py-2 border">
                          {item.status == 1 ? (
                            <div className="flex items-center gap-2">
                              <Input
                                value={item.reDefine_quantity}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (/^\d*$/.test(value)) {
                                    setReDefineQuantity(value);
                                    const updatedOrderData = {
                                      ...orderData,
                                      orderDetails: orderData.orderDetails.map(
                                        (detail, idx) =>
                                          idx === index
                                            ? {
                                                ...detail,
                                                reDefine_quantity: value,
                                              }
                                            : detail
                                      ),
                                    };
                                    setOrderData(updatedOrderData);
                                  }
                                }}
                                placeholder="quantity"
                                className="w-14"
                                maxLength={3}
                              />
                              <Button
                                onClick={() =>
                                  handleRefundItem(
                                    {
                                      ...item,
                                      sale_price:
                                        parseFloat(item.sale_price) -
                                        discountAmount,
                                    },
                                    index
                                  )
                                }
                                className={`bg-red-500 text-white hover:bg-red-600`}
                              >
                                Refund
                              </Button>
                            </div>
                          ) : (
                            <Button className={`bg-green-500 text-white`}>
                              Refunded
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="total-amount-container flex items-end flex-col border-r-[1px] border-l-[1px] border-b-[1px] py-2 px-4">
                <div className="sub-total flex items-center">
                  <h3 className="mr-4">Sub Total:</h3>
                  <h3 className="font-semibold">
                    <span className="uppercase">
                      {sesssionUser?.business?.currency}
                    </span>{" "}
                    {actualSubTotalAmount}
                  </h3>
                </div>
                <div className="tax-amount flex items-center">
                  <h3 className="mr-4">Tax amount:</h3>
                  <h3 className="font-semibold">
                    +{" "}
                    <span className="uppercase">
                      {sesssionUser?.business?.currency}
                    </span>{" "}
                    {(
                      orderData?.tax_amount -
                      singleItemTaxAmount * notActiveItemQuantity
                    ).toFixed(2)}
                  </h3>
                </div>

                <div className="discount-amount flex items-center">
                  <h3 className="mr-4">Discount amount:</h3>
                  <h3 className="font-semibold">
                    -{" "}
                    <span className="uppercase">
                      {sesssionUser?.business?.currency}
                    </span>{" "}
                    {orderData?.discount_type == "percentage"
                      ? (
                          totalDiscountAmount -
                          notActiveDiscountPrice * notActiveItemQuantity
                        ).toFixed(2)
                      : (
                          getDiscountAmount -
                          notActiveDiscountPrice * notActiveItemQuantity
                        ).toFixed(2)}
                  </h3>
                </div>
                <div className="total-amount flex items-center">
                  <h3 className="mr-4">Total amount:</h3>
                  <h3 className="font-semibold">
                    <span className="uppercase">
                      {sesssionUser?.business?.currency}
                    </span>{" "}
                    {activeSubTotalAmount -
                      (orderData?.discount_type == "percentage"
                        ? totalDiscountAmount -
                          notActiveDiscountPrice * notActiveItemQuantity
                        : getDiscountAmount -
                          notActiveDiscountPrice * notActiveItemQuantity) +
                      (orderData?.tax_amount -
                        singleItemTaxAmount * notActiveItemQuantity)}
                  </h3>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <DialogClose asChild>
              <Button
                variant="outline"
                onClick={() => {
                  setReferenceNumber("");
                  setOrderData({});
                }}
              >
                Close
              </Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}
