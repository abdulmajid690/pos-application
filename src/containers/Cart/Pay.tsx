import { useEffect, useState } from "react";
import { Input } from "@/components/input";
import {
  BadgeDollarSign,
  CreditCard,
  CircleDashed,
  UserPlus,
} from "lucide-react";
import { useData } from "@/context/dataContext";
import toast from "react-hot-toast";
import apiCall from "@/config/apiCall";
import moment from "moment";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/dialog";
import { Button } from "@/components/button";
import CreateCustomerModal from "./CreateCustomerModal";

const Pay = ({ cart, discount, subtotal, discountedPrice }: any) => {
  const {
    amount,
    user,
    setPercentage,
    percentage,
    fixed,
    setFixed,
    cashReceived,
    setCashReceived,
    discountAmount,
    taxAmount,
    setCart,
    selectedSalesman,
    selectedCustomer,
    setSelectedCustomer,
    setSelectedSalesman,
    branch,
    transactionId,
    setTransactionId,
    isSuper,
    setUser,
  } = useData();
  const [pin, setPin] = useState("");
  const [, setCurrentIndex] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [showCreateCustomerModal, setShowCreateCustomerModal] = useState(false);
  const [calculatorDisplay, setCalculatorDisplay] = useState("");
  const [activeField, setActiveField] = useState("cashReceived");

  useEffect(() => {
    const getUser = JSON.parse(sessionStorage.getItem("user"));
    setUser(getUser);
    setPercentage(user?.business?.default_sale_discount);
  }, []);

  const handleKeyPress = (key: string) => {
    if (key === "AC") {
      // Clear all calculator inputs
      setCalculatorDisplay("");
      if (activeField === "cashReceived") {
        setCashReceived("");
      } else if (activeField === "percentage") {
        setPercentage("");
      } else if (activeField === "fixed") {
        setFixed("");
      }
    } else if (key === ".") {
      // Handle decimal point
      if (activeField === "cashReceived" && !cashReceived.includes(".")) {
        const newValue = cashReceived + key;
        setCashReceived(newValue);
        setCalculatorDisplay(newValue);
      } else if (activeField === "percentage" && !percentage.includes(".")) {
        const newValue = percentage + key;
        setPercentage(newValue);
        setCalculatorDisplay(newValue);
      } else if (activeField === "fixed" && !fixed.includes(".")) {
        const newValue = fixed + key;
        setFixed(newValue);
        setCalculatorDisplay(newValue);
      }
    } else {
      let keyValue = key;

      if (key === "10") keyValue = "10";
      else if (key === "20") keyValue = "20";
      else if (key === "50") keyValue = "50";

      if (activeField === "cashReceived") {
        if (["10", "20", "50"].includes(key)) {
          setCashReceived(keyValue);
          setCalculatorDisplay(keyValue);
        } else {
          const newValue = cashReceived + keyValue;
          setCashReceived(newValue);
          setCalculatorDisplay(newValue);
        }
      } else if (activeField === "percentage") {
        const newValue = percentage + keyValue;
        setPercentage(newValue);
        setCalculatorDisplay(newValue);
      } else if (activeField === "fixed") {
        const newValue = fixed + keyValue;
        setFixed(newValue);
        setCalculatorDisplay(newValue);
      }
    }
  };

  const handleCompleteOrder = async (id: any, payment_type: string) => {
    const payload = {
      amount: String(amount + taxAmount),
      payment_status: payment_type,
      order_id: id,
      transaction_id: transactionId,
      payment_date: moment().format("DD-MM-YYYY"),
      additional_notes: "",
      discount_type: percentage ? "percentage" : fixed ? "fixed" : "",
      discount_amount: percentage ? percentage : fixed,
    };

    try {
      const response = await apiCall(
        "post",
        "/backend/order/complete",
        payload,
        {},
        {
          "x-access-token": JSON.parse(sessionStorage.getItem("token") || '""'),
        }
      );

      if (response.code === 200) {
        toast.success("Order completed successfully!");
        setCart([]);
        setPercentage('');
        setFixed('');
        handlePrint(response.data);
      } else {
        toast.error(response.message || "Failed to complete order.");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Error completing order.");
      // console.error(error);
    }
  };

  const handleOrder = async (payment_type: string, customerId?: string) => {
    if (!cart || cart.length === 0) {
      toast.error("Cart is empty!");
      return;
    }

    if (isSuper) {
      toast.error("Super Admin can't create order");
      return;
    }

    if (payment_type === "credit") {
      const customerIdToUse = customerId || selectedCustomer;
      if (!customerIdToUse) {
        setShowCreateCustomerModal(true);
        return;
      }
    }

    // Check if branch is available, with fallback to user.branch

    const user = JSON.parse(sessionStorage.getItem("user"));

    if (payment_type == "card" && !transactionId) {
      setShowModal(true);
      return;
    }

    const orderDetails = cart.map((item: any) => ({
      variation_ids: JSON.stringify([
        { variation_id: item.variation.id, color_id: item.color.id },
      ]),
      quantity: item.quantity,
      cost_price: item.cost_price,
      sale_price: item.sale_price,
      sku: item.sku,
      unit: item.units * item.quantity,
      net_cost: item.net_cost,
      status: 1,
      purchase_detail_id: item.id,
    }));

    const payload = {
      details: JSON.stringify(orderDetails),
      order_amount: String(
        amount + (percentage ? discountAmount : fixed ? parseFloat(fixed) : 0)
      ),
      tax_amount: JSON.stringify(taxAmount),
      total_amount: String((amount + taxAmount).toFixed(2)),
      order_date: moment().format("DD-MM-YYYY"),
      branch_id: user?.branch?.id,
      order_status: "New Order",
      customer_id: parseFloat(customerId || selectedCustomer),
      driver_id: 0,
      user_id: user?.id,
      salesman_id: selectedSalesman,
      discount_type: percentage ? "percentage" : fixed ? "fixed" : "",
      discount_amount: percentage ? percentage : fixed,
    };

    try {
      const response = await apiCall(
        "post",
        "/backend/order",
        payload,
        {},
        {
          "x-access-token": JSON.parse(sessionStorage.getItem("token") || '""'),
        }
      );

      if (response.code == 200) {
        toast.success("Order created successfully!");
        setSelectedSalesman("");
        setTransactionId("");
        handleCompleteOrder(response?.data?.id, payment_type);
      } else {
        toast.error(response.message || "Failed to create order.");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message);
      // console.error(error);
    }
  };

  const handleCustomerCreated = (customerId: string) => {
    setSelectedCustomer(customerId);
    handleOrder("credit", customerId);
  };

  const handlePrint = (orderData: any) => {
    if (!window.electron) {
      toast.error("Electron is not available.");
      return;
    }

    const user = JSON.parse(sessionStorage.getItem("user"));

    const itemsToPrint =
      orderData?.order?.orderDetails?.map((item) => {
        const variations = JSON.parse(item.variation_ids);
        const variationId = variations[0].variation_id;
        const colorId = variations[0].color_id;
        const variation =
          item?.purchase_detail?.product?.productVariations.find(
            (v) => v.id === variationId
          );
        const color = item?.purchase_detail?.product?.productColors.find(
          (c) => c.id === colorId
        );

        return {
          qty: item.quantity,
          item: item?.purchase_detail?.product?.title,
          variation: variation ? variation.title : "Unknown Variation",
          color: color ? color.title : "Unknown Color",
          unit: item?.unit,
          price: parseFloat(item.sale_price).toFixed(2),
          totalPrice: (
            parseFloat(item.sale_price) * parseInt(item.quantity)
          ).toFixed(2),
        };
      }) || [];

    const totalAmount = (
      parseFloat(orderData?.order?.order_amount) || 0
    ).toFixed(2);
    const taxAmount = (parseFloat(orderData?.order?.tax_amount) || 0).toFixed(
      2
    );
    const discountAmount = (
      parseFloat(orderData?.order?.discount_amount) || 0
    ).toFixed(2);
    const subTotalAmount = (
      parseFloat(totalAmount) -
      parseFloat(taxAmount) +
      parseFloat(discountAmount)
    ).toFixed(2);
    const discountedTotal = parseFloat(orderData?.order?.order_amount || 0);
    const reference_no = orderData?.order?.reference_no || " ";
    const findPrint = user?.branch?.printers?.find(
      (print: any) => print?.branch_id == user?.branch?.id
    );
    const getDiscountAmount =
      orderData?.order?.discount_type == "fixed"
        ? parseFloat(orderData?.order?.discount_amount)
        : (parseFloat(orderData?.order?.order_amount) / 100) *
        parseFloat(orderData?.order?.discount_amount);

    try {
      window.electron.printReceipt({
        items: itemsToPrint,
        total: getDiscountAmount
          ? parseFloat(discountedTotal) +
          parseFloat(taxAmount) -
          getDiscountAmount
          : parseFloat(amount) + parseFloat(taxAmount) - discount,
        tax: taxAmount,
        discount: getDiscountAmount ? getDiscountAmount : discount,
        beforeDiscount: subtotal ? subtotal : orderData?.order?.order_amount,
        reference_no: reference_no,
        branch_name: user?.branch?.title,
        company_name: user?.branch.company_name,
        address: user?.branch?.address,
        phone_number: user?.branch?.contact_no,
        business_url: user?.business?.web_url,
        printerSetting: { port: findPrint?.port, IP: findPrint?.ip },
        // printerSetting: { port: 9100, IP: "192.168.18.100" },
      });
    } catch (error) {
      console.error("Print error:", error);
      toast.error("Failed to print receipt.");
    }
  };

  const handlePrintLastOrder = async () => {
    const user = JSON.parse(sessionStorage.getItem("user"));

    try {
      const response = await apiCall(
        "get",
        `/pos/order/last_order?user_id=${user?.id}`,
        {},
        {},
        {
          "x-access-token": JSON.parse(sessionStorage.getItem("token") || '""'),
        }
      );

      if (response.code === 200) {
        handlePrint(response.data);
      } else {
        toast.error(response.message || "Failed to complete order.");
      }
    } catch (error) {
      toast.error("Error printing order.");
      console.error(error);
    }
  };

  return (
    <div>
      <div className="flex flex-[0.7] justify-between items-center gap-3">
        <Input value={(amount + taxAmount).toFixed(2)} className="h-10 mb-2" placeholder="Amount" />
      </div>

      <div className="grid grid-cols-4 gap-[10px]">
        {[7, 8, 9, 10].map((digit) => (
          <button
            key={digit}
            className={`border-2 border-gray text-[#666666] font-medium py-1 px-2 rounded text-[20px] ${digit === 10
              ? "bg-gradient-to-b from-[#706f6f] to-[#5c5757] text-white"
              : "bg-gradient-to-b from-[#fff] to-[#ECECEC]"
              }`}
            onClick={() => handleKeyPress(digit.toString())}
          >
            {digit}
          </button>
        ))}
        {[4, 5, 6, 20].map((digit) => (
          <button
            key={digit}
            className={`border-2 border-gray text-[#666666] font-medium py-1 px-2 rounded text-[20px] ${digit === 20
              ? "bg-gradient-to-b from-[#706f6f] to-[#5c5757] text-white"
              : "bg-gradient-to-b from-[#fff] to-[#ECECEC]"
              }`}
            onClick={() => handleKeyPress(digit.toString())}
          >
            {digit}
          </button>
        ))}
        {[1, 2, 3, 50].map((digit) => (
          <button
            key={digit}
            className={`border-2 border-gray text-[#666666] font-medium py-1 px-2 rounded text-[20px] ${digit === 50
              ? "bg-gradient-to-b from-[#706f6f] to-[#5c5757] text-white"
              : "bg-gradient-to-b from-[#fff] to-[#ECECEC]"
              }`}
            onClick={() => handleKeyPress(digit.toString())}
          >
            {digit}
          </button>
        ))}
        <button
          className="bg-gradient-to-b from-[#fff] to-[#ECECEC] col-span-2 border-2 border-gray text-[#666666] font-medium py-1 px-2 rounded text-[20px]"
          onClick={() => handleKeyPress("0")}
        >
          0
        </button>
        <button
          className="bg-gradient-to-b from-[#fff] to-[#ECECEC] border-2 border-gray text-[#666666] font-medium py-1 px-2 rounded text-[20px]"
          onClick={() => handleKeyPress(".")}
        >
          .
        </button>
        <button
          className="bg-[#FFC107] text-white font-medium py-1 px-2 rounded text-[20px]"
          onClick={() => handleKeyPress("AC")}
        >
          AC
        </button>
      </div>

      <div className="flex flex-1 justify-between items-center pt-6 gap-2">
        <Input
          value={percentage}
          className={`h-8 mb-2 p-2 ${activeField === "percentage" ? "ring-2 ring-blue-500" : ""
            }`}
          placeholder="Discount in %"
          onChange={(e) => setPercentage(e.target.value)}
          onFocus={() => setActiveField("percentage")}
        />
        <Input
          value={fixed}
          className={`h-8 mb-2 p-2 ${activeField === "fixed" ? "ring-2 ring-blue-500" : ""
            }`}
          placeholder="Fixed"
          onChange={(e) => setFixed(e.target.value)}
          onFocus={() => setActiveField("fixed")}
        />
      </div>

      <div className="flex flex-1 justify-between items-center pt-2 gap-2">
        <Input
          value={cashReceived}
          className={`h-8 mb-2 p-2 ${activeField === "cashReceived" ? "ring-2 ring-blue-500" : ""
            }`}
          placeholder="Cash Received"
          onChange={(e) => setCashReceived(e.target.value)}
          onFocus={() => setActiveField("cashReceived")}
        />
      </div>

      {cashReceived.length > 0 && (
        <div className="flex flex-1 justify-between items-center pt-2 gap-2">
          <Input
            value={cashReceived - amount}
            className="h-8 mb-2 p-2"
            placeholder="Balance"
          />
        </div>
      )}

      <div className="buttons">
        <div className="discount_cutting grid grid-cols-3 gap-[10px] mt-4 items-center w-full">
          <div
            className="rounded-md h-[70px] bg-[#7B38F8] grid place-items-center p-2 text-white cursor-pointer"
            onClick={() => handleOrder("cash")}
          >
            <BadgeDollarSign />
            <p className="text-[12px] font-medium">CASH</p>
          </div>
          <div
            className="rounded-md h-[70px] bg-[#DC3545] grid place-items-center p-2 text-white cursor-pointer"
            onClick={() => handleOrder("card")}
          >
            <CreditCard />
            <p className="text-[12px] text-center font-medium">CARD</p>
          </div>
          <div
            className="rounded-md h-[70px] bg-primary grid place-items-center p-2 text-white cursor-pointer relative"
            onClick={() => handleOrder("credit")}
          >
            <CircleDashed />
            <p className="text-[12px] text-center font-medium">CREDIT SALE</p>
            {!selectedCustomer && (
              <div className="absolute -top-1 -right-1 bg-orange-500 rounded-full p-1">
                <UserPlus size={12} />
              </div>
            )}
          </div>
        </div>
        <div
          className="rounded-md h-[40px] mt-3 bg-secondary grid place-items-center p-2 text-white cursor-pointer"
          onClick={() => handlePrintLastOrder()}
        >
          <p className="text-[12px] text-center">PRINT LAST ORDER</p>
        </div>
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="sm:max-w-4xl">
          {/* <DialogHeader>
            <DialogTitle>Refund Order</DialogTitle>
          </DialogHeader> */}
          <div className="grid gap-4 py-2">
            <label className="text-sm font-medium">Transaction id</label>
            <Input
              value={transactionId}
              onChange={(e) => setTransactionId(e.target.value)}
              placeholder="Enter transaction number"
            />
            <Button
              onClick={() => {
                setShowModal(false);
                handleOrder("card");
              }}
              className="bg-primary text-white w-[100px]"
            >
              Ok
            </Button>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Customer Modal */}
      <CreateCustomerModal
        open={showCreateCustomerModal}
        onOpenChange={setShowCreateCustomerModal}
        onCustomerCreated={handleCustomerCreated}
      />
    </div>
  );
};

export default Pay;
