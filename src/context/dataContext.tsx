import { createContext, useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiCall from "@/config/apiCall";

const DataContext = createContext(null);

export const DataProvider = ({ children }: any) => {
  const [cart, setCart] = useState<
    { id: number; quantity: number; sale_price: number }[]
  >([]);
  const [amount, setAmount] = useState(0);
  const [percentage, setPercentage] = useState("");
  const [fixed, setFixed] = useState("");
  const [cashReceived, setCashReceived] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [permissions, setPermissions] = useState([]);
  const [isSuper, setIsSuper] = useState(false);
  const [user, setUser] = useState({});
  const [taxAmount, setTaxAmount] = useState(0);
  const [barcodes, setBarcodes] = useState([]);
  const [sesssionUser, setSessionUser] = useState({});

  const [selectedCustomer, setSelectedCustomer] = useState<any>("");
  const [selectedSalesman, setSelectedSalesman] = useState<any>("");
  const [branch, setBranch] = useState<any>("");
  const [transactionId, setTransactionId] = useState<any>("");
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteInfo, setDeleteInfo] = useState<{
    path: any;
    id: number;
    message: string;
  } | null>(null);

  const [notifications, setNotifications] = useState<
    {
      id: number;
      message: string;
      time: string;
      read?: boolean;
      sku?: string;
      reference_no?: string;
      purchase_detail?: any;
    }[]
  >([]);

  const navigate = useNavigate();

  const handleGetPermissions = () => {
    try {
      const storedUser = sessionStorage.getItem("user");
      if (storedUser) {
        const user = JSON.parse(storedUser);
        if (user?.id) {
          setSessionUser(user);
          setIsSuper(user?.is_superadmin);
          setPermissions(JSON.parse(user?.role?.permissions || "[]"));
        }
      }
    } catch (error) {
      console.error("Failed to load permissions from sessionStorage:", error);
    }
  };

  const randomStringGenerator = () => {
    return (Math.random() + 1).toString(36).substring(7);
  };

  useEffect(() => {
    handleGetPermissions();
    loadNotificationsFromStorage();
  }, []);

  const loadNotificationsFromStorage = () => {
    try {
      const storedNotifications = sessionStorage.getItem("pos_notifications");
      if (storedNotifications) {
        const parsed = JSON.parse(storedNotifications);
        setNotifications(parsed);
      }
    } catch (error) {
      console.error("Error loading notifications from storage:", error);
    }
  };

  const saveNotificationsToStorage = (notifs) => {
    try {
      sessionStorage.setItem("pos_notifications", JSON.stringify(notifs));
    } catch (error) {
      console.error("Error saving notifications to storage:", error);
    }
  };

  const fetchNotifications = async () => {
    try {
      const token = sessionStorage.getItem("token");
      if (!token) {
        console.warn("No token found, loading from storage only");
        loadNotificationsFromStorage();
        return;
      }

      const response = await apiCall(
        "get",
        "/backend/productPurchase/check_alert_products",
        {},
        {},
        { "x-access-token": JSON.parse(token) }
      );

      if (response?.code === 200) {
        const storedNotifications = sessionStorage.getItem("pos_notifications");
        const existingNotifications = storedNotifications
          ? JSON.parse(storedNotifications)
          : [];

        const notifWithRead =
          response.data?.map((notif, index) => {
            const existing = existingNotifications.find(
              (existing) =>
                existing.sku === notif.purchase_detail?.sku ||
                existing.id === notif.id
            );

            return {
              ...notif,
              id: notif.id || `notif_${index}_${Date.now()}`,
              read:
                existing?.read ||
                notif.read === true ||
                notif.read === 1 ||
                false,
              time: notif.time || notif.created_at || new Date().toISOString(),
              sku: notif.purchase_detail?.sku || notif.sku,
              reference_no:
                notif.purchase_detail?.reference_no || notif.reference_no,
              message:
                notif.message ||
                `Low stock alert for ${notif.purchase_detail?.sku || "product"
                }`,
            };
          }) || [];

        setNotifications(notifWithRead);
        saveNotificationsToStorage(notifWithRead);
      } else {
        console.error(
          "Failed to fetch notifications:",
          response?.message || "Unknown error"
        );

        loadNotificationsFromStorage();
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);

      loadNotificationsFromStorage();
    }
  };

  const markNotificationRead = (id) => {
    setNotifications((prev) => {
      const updated = prev.map((notif) =>
        notif.id === id ? { ...notif, read: true } : notif
      );
      saveNotificationsToStorage(updated);
      return updated;
    });
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((notif) => ({ ...notif, read: true }));
      saveNotificationsToStorage(updated);
      return updated;
    });
  };

  const removeNotificationByReference = (referenceNo) => {
    setNotifications((prev) => {
      const updated = prev.filter(
        (notif) =>
          notif.reference_no !== referenceNo &&
          notif.sku !== referenceNo &&
          notif.purchase_detail?.reference_no !== referenceNo
      );
      saveNotificationsToStorage(updated);
      return updated;
    });
  };

  const removeNotificationBySku = (sku) => {
    setNotifications((prev) => {
      const updated = prev.filter(
        (notif) => notif.sku !== sku && notif.purchase_detail?.sku !== sku
      );
      saveNotificationsToStorage(updated);
      return updated;
    });
  };

  const clearAllNotifications = () => {
    setNotifications([]);
    sessionStorage.removeItem("pos_notifications");
  };

  const handleIncrease = (id: number) => {
    setCart((prevCart) =>
      prevCart.map((item) =>
        item.id === id ? { ...item, quantity: item.quantity + 1 } : item
      )
    );
  };

  const handleDecrease = (id: number) => {
    setCart((prevCart) => {
      const index = prevCart.findIndex((item) => item.id === id);
      if (index !== -1) {
        const newCart = [...prevCart];
        if (newCart[index].quantity > 1) {
          newCart[index].quantity -= 1;
        } else {
          newCart.splice(index, 1);
        }
        return newCart;
      }
      return prevCart;
    });
  };

  const totalPrice = cart.reduce(
    (total, item) => total + item?.sale_price * item?.quantity,
    0
  );

  useEffect(() => {
    if (typeof sessionStorage !== "undefined") {
      const getUser = JSON.parse(sessionStorage.getItem("user"));
      const getToken = JSON.parse(sessionStorage.getItem("token"));
      if (getUser) {
        setUser(getUser);
        // Set branch immediately when user is loaded
        if (getUser?.branch) {
          setBranch(getUser.branch);
        }
      }

      if (!getToken && !getUser) {
        navigate("/");
      }
    }
  }, []);

  useEffect(() => {
    if (user) {
      let getPercentage =
        (totalPrice / 100) *
        parseFloat(user?.business?.tax_settings[0]?.tax_amount);
      let getCustomerAfterTaxAmount =
        user?.business?.tax_settings[0]?.type == "exclusive"
          ? totalPrice + getPercentage
          : totalPrice;
      let getTaxAmount = getPercentage;
      setTaxAmount(getTaxAmount);
      setAmount(getCustomerAfterTaxAmount);
      setBranch(user?.branch);
    }
  }, [cart, user]);

  useEffect(() => {
    let newDiscountAmount = 0;

    if (percentage) {
      const percentageValue = parseFloat(percentage);
      if (!isNaN(percentageValue) && percentageValue > 0) {
        newDiscountAmount += (totalPrice * percentageValue) / 100;
      }
    }

    if (fixed) {
      const fixedValue = parseFloat(fixed);
      if (!isNaN(fixedValue) && fixedValue > 0) {
        newDiscountAmount += fixedValue;
      }
    }

    // Apply discount
    let discountedPrice = totalPrice - newDiscountAmount;
    if (discountedPrice < 0) discountedPrice = 0;

    // Calculate tax on discountedPrice
    let taxAmount = 0;
    let finalAmount = discountedPrice;

    if (user) {
      const taxRate = parseFloat(
        user?.business?.tax_settings[0]?.tax_amount || "0"
      );
      const taxType = user?.business?.tax_settings[0]?.type || "exclusive";

      if (taxType === "inclusive") {
        taxAmount = (discountedPrice * taxRate) / 100;
      } else {
        taxAmount = (discountedPrice * taxRate) / 100;
      }
    }

    setDiscountAmount(newDiscountAmount);
    setTaxAmount(taxAmount);
    setAmount(finalAmount);
  }, [percentage, fixed, totalPrice, user]);

  return (
    <DataContext.Provider
      value={{
        sesssionUser,
        cart,
        setCart,
        handleDecrease,
        handleIncrease,
        amount,
        setAmount,
        setPercentage,
        percentage,
        fixed,
        setFixed,
        cashReceived,
        setCashReceived,
        discountAmount,
        permissions,
        handleGetPermissions,
        isSuper,
        user,
        setUser,
        taxAmount,
        selectedCustomer,
        setSelectedCustomer,
        selectedSalesman,
        setSelectedSalesman,
        branch,
        transactionId,
        setTransactionId,
        barcodes,
        setBarcodes,
        showConfirm,
        setShowConfirm,
        deleteInfo,
        setDeleteInfo,
        notifications,
        setNotifications,
        fetchNotifications,
        markNotificationRead,
        markAllNotificationsRead,
        removeNotificationByReference,
        removeNotificationBySku,
        clearAllNotifications,
        loadNotificationsFromStorage,
        saveNotificationsToStorage,
        randomStringGenerator,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  return useContext(DataContext);
};
