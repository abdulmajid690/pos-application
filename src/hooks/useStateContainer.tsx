import { useState } from "react";
import moment from "moment";
import { useData } from "@/context/dataContext";

const useStateContainer = () => {
  const { randomStringGenerator } = useData();

  const [auth, setAuth] = useState({ email: "", password: "" });
  const [user, setUser] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    pin: "",
    mobile: "",
    address: "",
    locality: "",
    postcode: "",
    opening_time: "",
    role_id: "",
    business_id: "",
    is_active: false,
  });
  const [business, setBusiness] = useState<any>({
    title: "",
    code: "",
    start_date: moment().toDate(),
    default_profit_percentage: "",
    currency: "",
    time_zone: "",
    web_url: "",
    financial_year_start_month: "",
    stock_accounting_method: "",
    date_format: "",
    time_format: "",
    ntn_regsitration_name: "",
    ntn_number: "",
    sku_prefix: "",
    default_sale_discount: "",
    enable_reward_point: "",
    amount_reward_point: "",
    unit_reward_point: "",
    file: null,
    // file_name: '',
    status: false,
  });
  const [branch, setBranch] = useState({
    title: "",
    company_name: "",
    email: "",
    contact_no: "",
    address: "",
    code: "",
    web_url: "",
    user_ids: [],
    business_id: "",
    file: null,
    status: false,
  });
  const [category, setCategory] = useState({
    title: "",

    business_id: "",
    parent_id: 0,
    file: null,
    featured: false,
  });
  const [brand, setBrand] = useState({
    title: "",
    business_id: "",
    file: null,
    featured: false,
  });
  const [variant, setVariant] = useState({
    title: "",
    short_name: "",
    business_id: "",
  });
  const [colors, setColors] = useState({
    title: "",
    short_name: "",
    business_id: "",
  });
  const [taxSetting, setTaxSetting] = useState({
    type: "",
    tax_title: "",
    tax_amount: "",
    business_id: "",
    is_default: false,
  });
  const [cashDrawer, setCashDrawer] = useState({
    name: "",
    amount: "",
    date: moment().toDate(),
    branch_id: "",
  });
  const [unit, setUnit] = useState({
    name: "",
    short_name: "",
    operator: "",
    operator_value: "",
    business_id: "",
  });
  const [product, setProduct] = useState({
    title: "",
    description: "",
    description_for_invoice: "",
    delivery_description: "",
    shipment_description: "",
    return_description: "",
    sku: "",
    cost_price: "",
    sale_price: "",
    alert_quantity: "",
    remaining_quantity: "",
    variation_ids: [],
    color_ids: [],
    category_id: "",
    brand_id: "",
    unit_id: "",
    file: null,
    featured: false,
    status: false,
  });
  const [supplier, setSupplier] = useState({
    name: "",
    company: "",
    email: "",
    password: "",
    pin: "",
    mobile: "",
    address: "",
    locality: "",
    postcode: "",
    vat_no: "",
    business_id: "",
    is_active: false,
  });
  const [productPurchase, setProductPurchase] = useState({
    reference_no: randomStringGenerator(),
    purchase_date: moment().toDate(),
    purchase_status: "",
    additional_notes: "",
    branch_id: "",
    supplier_id: "",
    purchase_details: [],
    status: false,
  });
  const [salesman, setSalesman] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    pin: "",
    mobile: "",
    address: "",
    locality: "",
    postcode: "",
    license_no: "",
    id_number: "",
    fcm_token: "",
    branch_id: "",
    commission: "",
    info: "",
    file: null,
    is_active: false,
    is_online: false,
  });
  const [customer, setCustomer] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    pin: "",
    mobile: "",
    address: "",
    locality: "",
    postcode: "",
    license_no: "",
    id_number: "",
    fcm_token: "",
    branch_id: "",
    info: "",
    file: null,
    is_active: false,
    is_online: false,
    pre_selected: false,
  });
  const [printers, setPrinters] = useState({
    name: "",
    ip: "",
    port: "",
    type: "",
    no_of_prints: "",
    branch_id: "",
  });
  const [discount, setDiscount] = useState({
    name: "",
    type: "",
    amount: "",
  });
  const [payment, setPayment] = useState({
    amount: "",
    supplier_id: "",
    branch_id: "",
    purchase_id: "",
    file: null,
    additional_notes: "",
    transaction_id: "",
    payment_date: new Date(),
    payment_status: "",
  });
  const [role, setRole] = useState({
    name: "",
    display_name: "",
    type: "",
    branch_id: "",
    permissions: [
      {
        name: "role",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "user",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "branch",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "brand",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "business",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "cashDrawer",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "category",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "colors",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "customer",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "discount",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "Expenses",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "Expenses Categories",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "printer setting",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      // {
      //   name: "print label",
      //   permission: {
      //     create: false,
      //     read: false,
      //     update: false,
      //     delete: false,
      //   },
      //   status: false,
      // },
      {
        name: "product",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "productPurchase",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
          // restock_purchase: false,
          purchase_barcode: false,
        },
        status: false,
      },
      {
        name: "Reports",
        permission: {
          products_report: false,
          orders_report: false,
          returns_report: false,
          profit_loss_report: false,
          salesman_report: false,
          supplier_report: false,
        },
        status: false,
      },
      {
        name: "POS",
        permission: {
          read: false,
        },
        status: false,
      },
      {
        name: "salesman",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "supplier",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "taxSetting",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "unit",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
      {
        name: "variant",
        permission: {
          create: false,
          read: false,
          update: false,
          delete: false,
        },
        status: false,
      },
    ],
  });
  const [expenseCategory, setExpenseCategory] = useState({
    title: "",
    branch_id: "",
  });
  const [expense, setExpense] = useState({
    expense_description: "",
    expense_date: moment().toDate(),
    expense_category_id: "",
    charges: "",
    file: null,
  });

  const handleChange = (type: string, label: string, value: any) => {
    if (type == "auth") {
      setAuth({
        ...auth,
        [label]: value,
      });
    }
    if (type == "user") {
      setUser({
        ...user,
        [label]: value,
      });
    }
    if (type == "business") {
      setBusiness({
        ...business,
        [label]: value,
      });
    }
    if (type == "branch") {
      setBranch({
        ...branch,
        [label]: value,
      });
    }

    if (type == "category") {
      setCategory({
        ...category,
        [label]: value,
      });
    }
    if (type == "brand") {
      setBrand({
        ...brand,
        [label]: value,
      });
    }
    if (type == "variant") {
      setVariant({
        ...variant,
        [label]: value,
      });
    }
    if (type == "colors") {
      setColors({
        ...colors,
        [label]: value,
      });
    }
    if (type == "taxSetting") {
      setTaxSetting({
        ...taxSetting,
        [label]: value,
      });
    }
    if (type == "cashDrawer") {
      setCashDrawer({
        ...cashDrawer,
        [label]: value,
      });
    }
    if (type == "unit") {
      setUnit({
        ...unit,
        [label]: value,
      });
    }
    if (type == "product") {
      setProduct({
        ...product,
        [label]: value,
      });
    }
    if (type == "supplier") {
      setSupplier({
        ...supplier,
        [label]: value,
      });
    }
    if (type == "productPurchase") {
      setProductPurchase({
        ...productPurchase,
        [label]: value,
      });
    }
    if (type == "salesman") {
      setSalesman({
        ...salesman,
        [label]: value,
      });
    }
    if (type == "payment") {
      setPayment({
        ...payment,
        [label]: value,
      });
    }
    if (type == "customer") {
      setCustomer({
        ...customer,
        [label]: value,
      });
    }
    if (type == "printers") {
      setPrinters({
        ...printers,
        [label]: value,
      });
    }
    if (type == "discount") {
      setDiscount({
        ...discount,
        [label]: value,
      });
    }
    if (type == "expenseCategory") {
      setExpenseCategory({
        ...expenseCategory,
        [label]: value,
      });
    }
    if (type == "expense") {
      setExpense({
        ...expense,
        [label]: value,
      });
    }

    if (type === "role") {
      let duplicateArray: any = [...role?.permissions];
      if (label == "status") {
        duplicateArray[value].status = !duplicateArray[value].status;
      } else if (label == "create") {
        duplicateArray[value].permission[label] =
          !duplicateArray[value].permission[label];
      } else if (label == "read") {
        duplicateArray[value].permission[label] =
          !duplicateArray[value].permission[label];
      } else if (label == "update") {
        duplicateArray[value].permission[label] =
          !duplicateArray[value].permission[label];
      } else if (label == "delete") {
        duplicateArray[value].permission[label] =
          !duplicateArray[value].permission[label];
      } else {
        duplicateArray[value].permission[label] =
          !duplicateArray[value].permission[label];
      }
      setRole({ ...role, permissions: duplicateArray });
    }
  };

  return {
    auth,
    setAuth,
    user,
    setUser,
    business,
    setBusiness,
    branch,
    setBranch,
    category,
    setCategory,
    brand,
    setBrand,
    variant,
    setVariant,
    colors,
    setColors,
    taxSetting,
    setTaxSetting,
    cashDrawer,
    setCashDrawer,
    unit,
    setUnit,
    product,
    setProduct,
    supplier,
    setSupplier,
    productPurchase,
    setProductPurchase,
    salesman,
    setSalesman,
    customer,
    setCustomer,
    printers,
    setPrinters,
    discount,
    setDiscount,
    role,
    setRole,
    expenseCategory,
    setExpenseCategory,
    expense,
    setExpense,
    payment,
    setPayment,
    handleChange,
  };
};

export default useStateContainer;
