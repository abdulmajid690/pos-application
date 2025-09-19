import Login from "@/containers/Auth/Login";
import Dashboard from "@/containers/Main/Dashboard";
import Pin from "@/containers/Auth/Pin";
import Cart from "@/containers/Cart/Cart";
import OpenCash from "@/containers/OpenCash/OpenCash";
import Branches from "@/pages/branch/Branches";
import CreateBranch from "@/pages/branch/CreateBranch";
import EditBranch from "@/pages/branch/EditBranch";
import Suppliers from "@/pages/Supplier/Suppliers";
import CreateSupplier from "@/pages/Supplier/CreateSupplier";
import EditSupplier from "@/pages/Supplier/EditSupplier";
import Customers from "@/pages/Customers/Customers";
import CreateCustomer from "@/pages/Customers/CreateCustomer";
import EditCustomer from "@/pages/Customers/EditCustomer";
import Salesman from "@/pages/Salesman/Salesman";
import CreateSalesman from "@/pages/Salesman/CreateSalesman";
import EditSalesman from "@/pages/Salesman/EditSalesman";
import Users from "@/pages/users/Users";
import CreateUser from "@/pages/users/CreateUser";
import EditUser from "@/pages/users/EditUser";
import Categories from "@/pages/Categories/Categories";
import CreateCategory from "@/pages/Categories/CreateCategory";
import EditCategory from "@/pages/Categories/EditCategory";
import Brands from "@/pages/Brands/Brands";
import CreateBrand from "@/pages/Brands/CreateBrand";
import EditBrand from "@/pages/Brands/EditBrand";
import Units from "@/pages/Units/Units";
import CreateUnit from "@/pages/Units/CreateUnit";
import EditUnit from "@/pages/Units/EditUnit";
import Variations from "@/pages/variations/Variations";
import CreateVariation from "@/pages/variations/CreateVariation";
import EditVariation from "@/pages/variations/EditVariation";
import Products from "@/pages/Products/Products";
import CreateProduct from "@/pages/Products/CreateProduct";
import EditProduct from "@/pages/Products/EditProduct";
import Purchases from "@/pages/Purchase/Purchases";
import CreatePurchase from "@/pages/Purchase/CreatePurchase";
import EditPurchase from "@/pages/Purchase/EditPurchase";
import CashDrawer from "@/pages/CashDrawer/CashDrawer";
import CreateCashDrawer from "@/pages/CashDrawer/CreateCashDrawer";
import EditCashDrawer from "@/pages/CashDrawer/EditCashDrawer";
import Colors from "@/pages/color/Colors";
import CreateColor from "@/pages/color/CreateColor";
import EditColor from "@/pages/color/EditColor";
import Discounts from "@/pages/discount/Discounts";
import CreateDiscount from "@/pages/discount/CreateDiscount";
import EditDiscount from "@/pages/discount/EditDiscount";
import Tax from "@/pages/tax/Tax";
import CreateTax from "@/pages/tax/CreateTax";
import EditTax from "@/pages/tax/EditTax";
import Business from "@/pages/business/Business";
import CreateBusiness from "@/pages/business/CreateBusiness";
import EditBusiness from "@/pages/business/EditBusiness";
import Roles from "@/pages/role/Roles";
import CreateRoles from "@/pages/role/CreateRoles";
import EditRoles from "@/pages/role/EditRoles";
import Printers from "@/pages/Printers/Printer";
import CreatePrinters from "@/pages/Printers/CreatePrinter";
import EditPrinters from "@/pages/Printers/EditPrinter";
import ExpenseCategory from "@/pages/expenseCategory/ExpenseCategory";
import CreateExpenseCategory from "@/pages/expenseCategory/CreateExpenseCategory";
import EditExpenseCategory from "@/pages/expenseCategory/EditExpenseCategory";
import Expense from "@/pages/expense/Expense";
import CreateExpense from "@/pages/expense/CreateExpense";
import EditExpense from "@/pages/expense/EditExpense";
import OrderReport from "@/pages/order/OrderReport";
import SalesmanReport from "@/pages/salesmanReport/SalesmanReport";
import SupplierReport from "@/pages/supplierReport/SupplierReport";
import MakePayment from "@/pages/supplierReport/MakePayment";
import ProfitLossReport from "@/pages/profitLossReport/ProfitLossReport";
import Barcode_pdf from "@/pages/barcode/Barcode_pdf";
import Reports from "@/pages/Reports/Reports";
import Restock from "@/pages/restock/Restock";
import purchaseBarcodes from "@/pages/PurchaseBarcodes/purchaseBarcodes";
import ProductReport from "@/pages/order/ProductReport";
import ReturnReport from "@/pages/order/ReturnReport";
import CustomBarcode from "@/pages/PurchaseBarcodes/CustomBarcode";

const routes: any = [
  {
    path: "/",
    Element: Login,
  },
  {
    path: "/pin",
    Element: Pin,
  },
  {
    path: "/dashboard",
    Element: Dashboard,
  },
  {
    path: "/cart",
    Element: Cart,
  },
  {
    path: "/opencash",
    Element: OpenCash,
  },
  {
    path: "/branch/branches",
    Element: Branches,
  },
  {
    path: "/branch/create",
    Element: CreateBranch,
  },
  {
    path: "/branch/edit/:id",
    Element: EditBranch,
  },
  {
    path: "/supplier/suppliers",
    Element: Suppliers,
  },
  {
    path: "/supplier/create",
    Element: CreateSupplier,
  },
  {
    path: "/supplier/edit/:id",
    Element: EditSupplier,
  },
  {
    path: "/customer/customers",
    Element: Customers,
  },
  {
    path: "/customer/create",
    Element: CreateCustomer,
  },
  {
    path: "/customer/edit/:id",
    Element: EditCustomer,
  },
  {
    path: "/pos/customer/create",
    Element: CreateCustomer,
  },
  {
    path: "/salesman/salesmans",
    Element: Salesman,
  },
  {
    path: "/salesman/create",
    Element: CreateSalesman,
  },
  {
    path: "/salesman/edit/:id",
    Element: EditSalesman,
  },
  {
    path: "/user/users",
    Element: Users,
  },
  {
    path: "/user/create",
    Element: CreateUser,
  },
  {
    path: "/user/edit/:id",
    Element: EditUser,
  },
  {
    path: "/category/categories",
    Element: Categories,
  },
  {
    path: "/category/create",
    Element: CreateCategory,
  },
  {
    path: "/category/edit/:id",
    Element: EditCategory,
  },
  {
    path: "/brand/brands",
    Element: Brands,
  },
  {
    path: "/brand/create",
    Element: CreateBrand,
  },
  {
    path: "/brand/edit/:id",
    Element: EditBrand,
  },
  {
    path: "/unit/units",
    Element: Units,
  },
  {
    path: "/unit/create",
    Element: CreateUnit,
  },
  {
    path: "/unit/edit/:id",
    Element: EditUnit,
  },
  {
    path: "/variation/variations",
    Element: Variations,
  },
  {
    path: "/variation/create",
    Element: CreateVariation,
  },
  {
    path: "/variation/edit/:id",
    Element: EditVariation,
  },
  {
    path: "/color/colors",
    Element: Colors,
  },
  {
    path: "/color/create",
    Element: CreateColor,
  },
  {
    path: "/color/edit/:id",
    Element: EditColor,
  },
  {
    path: "/product/products",
    Element: Products,
  },
  {
    path: "/product/create",
    Element: CreateProduct,
  },
  {
    path: "/product/edit/:id",
    Element: EditProduct,
  },
  {
    path: "/purchase/purchases",
    Element: Purchases,
  },
  {
    path: "/purchase/custom-barcode",
    Element: CustomBarcode,
  },
  {
    path: "/purchase/barcodes",
    Element: purchaseBarcodes,
  },
  {
    path: "/purchase/create",
    Element: CreatePurchase,
  },
  {
    path: "/purchase/edit/:id",
    Element: EditPurchase,
  },
  {
    path: "/cashdrawer/cashdrawers",
    Element: CashDrawer,
  },
  {
    path: "/cashdrawer/create",
    Element: CreateCashDrawer,
  },
  {
    path: "/cashdrawer/edit/:id",
    Element: EditCashDrawer,
  },
  {
    path: "/discount/discounts",
    Element: Discounts,
  },
  {
    path: "/discount/create",
    Element: CreateDiscount,
  },
  {
    path: "/discount/edit/:id",
    Element: EditDiscount,
  },
  {
    path: "/tax/taxes",
    Element: Tax,
  },
  {
    path: "/tax/create",
    Element: CreateTax,
  },
  {
    path: "/tax/edit/:id",
    Element: EditTax,
  },
  {
    path: "/business/businesses",
    Element: Business,
  },
  {
    path: "/business/create",
    Element: CreateBusiness,
  },
  {
    path: "/business/edit/:id",
    Element: EditBusiness,
  },
  {
    path: "/role/roles",
    Element: Roles,
  },
  {
    path: "/role/create",
    Element: CreateRoles,
  },
  {
    path: "/role/edit/:id",
    Element: EditRoles,
  },
  {
    path: "/printer/printers",
    Element: Printers,
  },
  {
    path: "/printer/create",
    Element: CreatePrinters,
  },
  {
    path: "/printer/edit/:id",
    Element: EditPrinters,
  },
  {
    path: "/expensecategory/expensecategories",
    Element: ExpenseCategory,
  },
  {
    path: "/expensecategory/create",
    Element: CreateExpenseCategory,
  },
  {
    path: "/expensecategory/edit/:id",
    Element: EditExpenseCategory,
  },
  {
    path: "/expense/expenses",
    Element: Expense,
  },
  {
    path: "/expense/create",
    Element: CreateExpense,
  },
  {
    path: "/expense/edit/:id",
    Element: EditExpense,
  },
  {
    path: "/reports/reports",
    Element: Reports,
  },
  {
    path: "/reports/product",
    Element: ProductReport,
  },
  {
    path: "/order/report",
    Element: OrderReport,
  },
  {
    path: "/order/return",
    Element: ReturnReport,
  },
  {
    path: "/salesman/report",
    Element: SalesmanReport,
  },
  {
    path: "/supplier/report",
    Element: SupplierReport,
  },
  {
    path: "/profit_loss_report/report",
    Element: ProfitLossReport,
  },
  {
    path: "/supplier/make-payment",
    Element: MakePayment,
  },
  // { path: "/barcode/pdf", Element: Barcode_pdf },
];

export default routes;
