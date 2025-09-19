import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/drawer";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { useEffect, useState } from "react";
import apiCall from "@/config/apiCall";
import imageUrl from "@/config/imageUrl";
import blockImg from "@/assets/block.png";
import { useData } from "@/context/dataContext";
import toast from "react-hot-toast";

const CategoryDrawer = () => {
  const { cart, setCart, user, setUser } = useData();
  const [categories, setCategories] = useState([]);
  const [Products, setProducts] = useState([]);
  const [purchaseDetail, setPurchaseDetail] = useState([]);
  const [filter, setFilter] = useState([]);
  const [outStockData, setOutStockData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const getUser = JSON.parse(sessionStorage.getItem("user"));
    setUser(getUser);
  }, []);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const response = await apiCall(
          "get",
          "/pos/category",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const productResponse = await apiCall(
          "get",
          "/pos/product",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const purchaseResponse = await apiCall(
          "get",
          "/pos/purchaseDetails",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const outStockData = await apiCall(
          "get",
          "/backend/productPurchase/check_alert_products",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        if (response?.code == 200) {
          setCategories(
            response.data?.rows?.map((category: any) => {
              return { ...category, type: "category" };
            })
          );

          setFilter(
            response.data?.rows?.map((category: any) => {
              return { ...category, type: "category" };
            })
          );
          if (productResponse?.code == 200) {
            setLoading(false);
            setProducts(
              productResponse.data?.rows?.map((product: any) => {
                return { ...product, type: "product" };
              })
            );
            if (purchaseResponse?.code == 200) {
              setPurchaseDetail(
                purchaseResponse.data?.rows?.map((purchase: any) => {
                  return { ...purchase, type: "purchase_detail" };
                })
              );
              if (outStockData?.code == 200) {
                setOutStockData(outStockData?.data);
              }
            }
          }
        }
      } catch (error: any) {
        setLoading(false);
        setError(error.message);
      }
    })();
  }, []);

  const handleSelect = (id: any, type: any) => {
    let filterProducts: any = [];
    if (type == "category") {
      filterProducts = Products?.filter(
        (product: any) => product?.category_id == id
      );
    } else if (type == "product") {
      const findSingleProduct = Products?.find(
        (product: any) => product?.id == id
      );
      let localArr = purchaseDetail?.filter(
        (purchsase: any) => purchsase?.product_id == id
      );

      if (findSingleProduct && localArr?.length > 0) {
        filterProducts = localArr?.map((item: any) => {
          const { variation_ids } = item;
          let ids = JSON.parse(variation_ids);
          const findUnavailableItem = outStockData?.find(
            (i: any) => i?.purchase_detail?.sku == item?.sku
          );
          return {
            ...item,
            units: JSON.parse(findSingleProduct?.unit?.operator_value),
            file: findSingleProduct?.file,
            title: findSingleProduct?.title,
            color: findSingleProduct?.productColors?.find(
              (color: any) => color?.id == JSON.parse(ids[0]?.color_id)
            ),
            variation: findSingleProduct?.productVariations?.find(
              (variation: any) =>
                variation?.id == JSON.parse(ids[0]?.variation_id)
            ),
            summary: findUnavailableItem
              ? findUnavailableItem?.remainQuantity == 0
                ? "out of stock"
                : findUnavailableItem?.remainQuantity < 5
                ? `${findUnavailableItem?.remainQuantity} on stock`
                : ""
              : "",
            status:
              findUnavailableItem && findUnavailableItem?.remainQuantity == 0
                ? 0
                : 1,
          };
        });
      }
    } else if (type == "purchase_detail") {
      const findProduct = filter?.find((product: any) => product?.id == id);
      if (findProduct) {
        let findProductOnCart = cart?.find(
          (item: any) => item?.id == findProduct?.id
        );
        if (findProductOnCart) {
          let duplicateArr = cart?.map((item: any) => {
            return item?.id == findProductOnCart?.id
              ? { ...item, quantity: findProductOnCart?.quantity + 1 }
              : item;
          });
          setCart(duplicateArr);
          toast.success(`${findProduct.title} has been added to the cart!`);
        } else {
          let obj = { ...findProduct, quantity: 1 };
          setCart([...cart, obj]);
          toast.success(`${findProduct.title} has been added to the cart!`);
        }
      }
    }
    if (filterProducts?.length > 0) {
      setFilter(filterProducts);
    }
  };

  return (
    <Drawer>
      <DrawerTrigger>
        <Button className="h-9 w-full bg-blue-500 hover:bg-secondary text-white">
          {" "}
          Categories
        </Button>
      </DrawerTrigger>
      <DrawerContent className="bg-[#EEF2F6]">
        <DrawerHeader>
          <DrawerTitle>Select Category based Products?</DrawerTitle>
          <DrawerDescription>Categories List.</DrawerDescription>
        </DrawerHeader>
        <div className="min-h-[500px] max-h-[50vh] overflow-y-auto">
          <div className="grid grid-cols-3 sm:grid-cols-8 gap-4 m-5">
            {filter?.map((item: any, index: number) => {
              return (
                <Card
                  key={index}
                  className={`hover:bg-secondary hover:text-white bg-white text-black py-5 px-2 w-full cursor-pointer shadow-xl shadow-gray-300 ${
                    item?.status == 0 ? "opacity-50 pointer-events-none" : ""
                  }`}
                  onClick={() => handleSelect(item?.id, item?.type)}
                >
                  <div className="flex items-center justify-center flex-col">
                    {item?.summary && (
                      <span className="text-[10px] text-red-600">
                        {item?.summary}
                      </span>
                    )}
                    <img
                      src={`${imageUrl}/${item?.file}`}
                      alt={item?.title}
                      className="w-[30px] h-[30px]"
                      onError={(e: any) => (e.target.src = blockImg)}
                    />
                    <h4 className="mt-2 text-sm font-semibold">{item.title}</h4>
                    <h4 className="font-semibold text-[12px]">
                      {item?.variation?.title
                        ? `Size : ${item?.variation?.title}`
                        : ""}
                    </h4>
                    <h4 className="font-semibold text-[12px]">
                      {item?.color?.title
                        ? `Color : ${item?.color?.title}`
                        : ""}
                    </h4>

                    <h4 className="font-bold text-[12px]">
                      {item?.sale_price
                        ? `Price : ${user?.business?.currency}  ${item.sale_price}`
                        : ""}
                    </h4>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
        <DrawerFooter>
          <DrawerClose>
            {/* <Button className="bg-secondary text-white">Submit</Button>  */}
            <Button
              type="button"
              className="bg-secondary text-white hover:bg-primary"
              variant="outline"
              onClick={() => setFilter(categories)}
            >
              back
            </Button>
            <Button
              className="bg-secondary text-white hover:bg-primary"
              variant="outline"
            >
              Close
            </Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
};

export default CategoryDrawer;
