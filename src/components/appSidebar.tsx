"use client";

import * as React from "react";
import {
  BookOpen,
  SquareChartGantt,
  Settings2,
  Barcode,
  UserCog,
  ShoppingBasket,
  HousePlus,
  PanelBottom,
} from "lucide-react";

import icon from "../assets/icon.png";

import { NavMain } from "@/components/navMain";
import { NavUser } from "@/components/navUser";

import { useNavigate, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
  SidebarMenuButton,
} from "@/components/sidebar";
import { json } from "stream/consumers";
import { useData } from "@/context/dataContext";

const data = {
  user: {
    avatar: "/avatars/shadcn.jpg",
  },

  navMain: [
    {
      title: "User Management",
      url: "#",
      icon: UserCog,
      isActive: true,
      items: [
        {
          title: "Roles & Permissions",
          url: "/role/roles",
          permission: "role",
        },
        {
          title: "Users",
          url: "/user/users",
          permission: "user",
        },
        {
          title: "Salesman",
          url: "/salesman/salesmans",
          permission: "salesman",
        },
        {
          title: "Customers",
          url: "/customer/customers",
          permission: "customer",
        },
        {
          title: "Suppliers",
          url: "/supplier/suppliers",
          permission: "supplier",
        },
      ],
    },
    {
      title: "Branch",
      url: "/branch/branches",
      icon: HousePlus,
      permission: "branch",
    },
    {
      title: "Products",
      url: "#",
      icon: Barcode,
      items: [
        {
          title: "Categories",
          url: "/category/categories",
          permission: "category",
        },
        {
          title: "Brands",
          url: "/brand/brands",
          permission: "brand",
        },
        {
          title: "Units",
          url: "/unit/units",
          permission: "unit",
        },
        {
          title: "Variations",
          url: "/variation/variations",
          permission: "variant",
        },
        {
          title: "Colors",
          url: "/color/colors",
          permission: "colors",
        },
        {
          title: "Products",
          url: "/product/products",
          permission: "product",
        },
      ],
    },
    {
      title: "Purchases",
      url: "#",
      icon: SquareChartGantt,
      items: [
        {
          title: "Purchases",
          url: "/purchase/purchases",
          permission: "productPurchase",
        },
        // {
        //   title: "Restock",
        //   url: "/restock/Restock",
        //   permission: "productPurchase",
        //   secondName: "restock_purchase",
        // },
        {
          title: "Purchase Barcodes",
          url: "/purchase/barcodes",
          permission: "productPurchase",
          secondName: "purchase_barcode",
        },
      ],
    },
    {
      title: "Expenses",
      url: "#",
      icon: BookOpen,
      items: [
        {
          title: "Expense Categories",
          url: "/expensecategory/expensecategories",
          permission: "Expenses Categories",
        },
        {
          title: "Expenses",
          url: "/expense/expenses",
          permission: "Expenses",
        },
      ],
    },
    {
      title: "Reports",
      icon: SquareChartGantt,
      items: [
        {
          title: "Product Report",
          url: "/reports/product",
          permission: "Reports",
          secondName: "products_report",
        },
        {
          title: "Profit Loss Report",
          url: "/profit_loss_report/report",
          permission: "Reports",
          secondName: "profit_loss_report",
        },
        {
          title: "Supplier Report",
          url: "/supplier/report",
          permission: "Reports",
          secondName: "supplier_report",
        },
        {
          title: "Salesman Report",
          url: "/salesman/report",
          permission: "Reports",
          secondName: "salesman_report",
        },
        {
          title: "POS Orders Report",
          url: "/order/report",
          permission: "Reports",
          secondName: "orders_report",
        },
        {
          title: "Returns",
          url: "/order/return",
          permission: "Reports",
          secondName: "returns_report",
        },
      ],
    },

    {
      title: "Settings",
      url: "#",
      icon: Settings2,
      items: [
        {
          title: "Tax Settings",
          url: "/tax/taxes",
          permission: "taxSetting",
        },
        {
          title: "Business Settings",
          url: "/business/businesses",
          permission: "business",
        },
        {
          title: "Printer Settings",
          url: "/printer/printers",
          permission: "printer setting",
        },
      ],
    },
    {
      title: "Cash Drawer",
      url: "/cashdrawer/cashdrawers",
      icon: PanelBottom,
      permission: "cashDrawer",
    },
    {
      title: "Discounts",
      url: "/discount/discounts",
      icon: PanelBottom,
      permission: "discount",
    },
  ],
};

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = React.useState<any>({});
  const { permissions, isSuper } = useData();

  const isPOSActive =
    location.pathname === "/cart" || location.pathname === "/opencash";

  if (isPOSActive && !isSuper) {
    return null;
  }

  React.useEffect(() => {
    const userData = JSON.parse(sessionStorage.getItem("user"));
    if (userData != null) {
      setUser(userData);
    }
  }, []);

  const hasPermission = (permissionName, isSuper) => {
    if (isSuper == true) {
      return true;
    }

    const permission = permissions.find((perm) => perm.name === permissionName);

    if (permission) {
      return (
        permission.status === true &&
        (permission.permission.read === true || isSuper)
      );
    } else {
      return false;
    }
  };

  // const hasSubItemPermission = (permissionName, isSuper, secondName) => {
  //   if (isSuper == true) {
  //     return true;
  //   }

  //   const permission = permissions.find((perm) => perm.name === permissionName);

  //   if (permission) {

  //     if (permission.name === "productPurchase" && (secondName == "restock_purchase" || secondName == "purchase_barcode")) {
  //       console.log('salam', permission)
  //       return (
  //         permission.status === true &&
  //         (permission.permission.restock_purchase === true || permission.permission.purchase_barcode === true || isSuper)
  //       );
  //     } else {
  //       console.log('else')
  //       return (
  //         permission.status === true &&
  //         (permission.permission.read === true || isSuper)
  //       );
  //     }

  //   } else {
  //     return false;
  //   }
  // };

  const hasSubItemPermission = (permissionName, isSuper, secondName) => {
    if (isSuper === true) {
      return true;
    }

    const permission = permissions.find((perm) => perm.name === permissionName);

    if (!permission || permission.status !== true) return false;

    const perms = permission.permission || {};

    // If a secondName is provided, check that specific key
    if (secondName) {
      return perms[secondName] === true;
    }

    // If no secondName, fallback to checking 'read'
    return perms.read === true;
  };

  const filteredNavMain = data.navMain
    .filter((item) => {
      if (isSuper == true) {
        return true;
      }

      const mainItemHasPermission =
        item.permission && hasSubItemPermission(item.permission, isSuper, "");

      const filteredSubItems = item.items
        ? item.items.filter((subItem) => {
            return (
              subItem.permission &&
              hasSubItemPermission(
                subItem.permission,
                isSuper,
                subItem.secondName
              )
            );
          })
        : [];

      return mainItemHasPermission || filteredSubItems.length > 0;
    })
    .map((item) => ({
      ...item,
      items: item.items
        ? item.items.filter((subItem) => {
            return (
              subItem.permission &&
              hasSubItemPermission(
                subItem.permission,
                isSuper,
                subItem.secondName
              )
            );
          })
        : [],
    }));

  // const filteredNavMain = data.navMain
  // .filter((item) => {
  //   if (isSuper === true) {
  //     return true;
  //   }

  //   const mainItemHasPermission =
  //     item.permission && hasPermission(item.permission, isSuper);

  //   const filteredSubItems = item.items
  //     ? item.items.filter((subItem) => {
  //         return (
  //           subItem.permission && hasPermission(subItem.permission, isSuper)
  //         );
  //       })
  //     : [];
  //       console.log(mainItemHasPermission,"filteredSubItems")

  //   return mainItemHasPermission || filteredSubItems.length > 0 || !item.items;
  // })
  // .map((item) => ({
  //   ...item,
  //   items: item.items
  //     ? item.items.filter((subItem) => {
  //         return (
  //           subItem.permission && hasPermission(subItem.permission, isSuper)
  //         );
  //       })
  //     : [],
  // }));

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenuButton
          size="lg"
          onClick={() => navigate("/dashboard")}
          className="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
        >
          <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
            <img className="w-full" src={icon} alt="Binary Pos" />
          </div>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="truncate font-semibold">Binary Pos</span>
            <span className="truncate text-xs">basic</span>
          </div>
        </SidebarMenuButton>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={filteredNavMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={{ ...data.user, dynamicData: user }} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
