import { Card, CardFooter } from "@/components/card";
import { Input } from "@/components/input";
import { Label } from "@/components/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
} from "@/components/select";
import Layout from "@/layout/layout";
import Pay from "./Pay";
import CategoryDrawer from "./CategoryDrawer";
import BrandDrawer from "./BrandDrawer";
import CartItems from "./CartItems";
import { useData } from "@/context/dataContext";
import { useState, useEffect, useMemo } from "react";
import apiCall from "@/config/apiCall";
import toast from "react-hot-toast";

const Cart = () => {
  const {
    cart,
    setCart,
    handleDecrease,
    handleIncrease,
    amount,
    discountAmount,
    taxAmount,
    selectedCustomer,
    selectedSalesman,
    setSelectedCustomer,
    setSelectedSalesman,
    user,
    setUser
  }: any = useData();
  const [customer, setCustomer] = useState([]);
  const [salesman, setSalesman] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [inputMode, setInputMode] = useState("scan");
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [purchaseDetails, setPurchaseDetails] = useState([]);


  useEffect(() => {
    const getUser = JSON.parse(sessionStorage.getItem("user"));
    setUser(getUser)
  }, [])

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const response = await apiCall(
          "get",
          "/pos/customer",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const salesmanResponse = await apiCall(
          "get",
          "/pos/salesman",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        if (response?.code == 200) {
          const preSelectedCustomer = response.data?.rows?.find((pre) => pre?.pre_selected === true);
          setLoading(false);
          setCustomer(response.data?.rows);
          if (preSelectedCustomer) { setSelectedCustomer(preSelectedCustomer?.id) }
        }
        if (salesmanResponse?.code == 200) {
          setLoading(false);
          setSalesman(salesmanResponse.data?.rows);
        }
      } catch (error: any) {
        setLoading(false);
        setError(error.message);
      }
    })();
  }, []);

  // Function to fetch purchase details when manual mode is selected
  const fetchPurchaseDetails = async () => {
    try {
      const response = await apiCall(
        "get",
        `/pos/purchaseDetails`,
        {},
        {},
        { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
      );
      if (response?.code == 200) {
        setPurchaseDetails(response.data || []);
      }
    } catch (error) {
      console.error('Failed to fetch purchase details:', error);
      setPurchaseDetails([]);
    }
  };

  // Function to filter purchase details locally by SKU
  const filterProductsBySku = (searchQuery: string) => {
    if (!searchQuery) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }
    // Filter products by SKU that matches the search query character-wise
    const filteredProducts = purchaseDetails?.rows?.filter((product: any) =>
      product?.sku && product?.sku?.toLowerCase().includes(searchQuery?.toLowerCase())
    );
    setSuggestions(filteredProducts || []);
    setShowSuggestions(filteredProducts && filteredProducts?.length > 0);
  };

  useEffect(() => {
    const getSingleItemBySku = async () => {
      try {
        const response = await apiCall(
          "get",
          `/pos/purchaseDetails/get_item_by_sku?sku=${query}`,
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        if (response?.code === 200) {
          const {
            variation_ids,
            sale_price,
            product: { productColors, productVariations },
          } = response.data;
          const ids = JSON.parse(variation_ids);
          if (ids?.length > 0) {
            const findVariation = productVariations?.find(
              (item: any) => item?.id === ids[0]?.variation_id
            );
            const findColor = productColors?.find(
              (item: any) => item?.id === ids[0]?.color_id
            );

            // Check if the item is already in the cart
            const existingItemIndex = cart.findIndex(item => item.sku === response.data.sku);
            if (existingItemIndex === -1) {
              const newItem = {
                ...response.data,
                quantity: 1,
                units: JSON.parse(response?.data?.product?.unit?.operator_value),
                title: response?.data?.product?.title,
                color: findColor,
                variation: findVariation,
              };
              setCart((prevCart) => [...prevCart, newItem]);
            } else {
              // Optionally, you can increase the quantity of the existing item
              const updatedCart = [...cart];
              updatedCart[existingItemIndex].quantity += 1;
              setCart(updatedCart);
            }
            setQuery("");
          }
        }
      } catch (error) {
        setQuery("");
        toast.error(error?.response?.data?.message, {
          duration: 3000,
        });
      }
    };

    if (query) {
      if (inputMode === "scan") {
        getSingleItemBySku();
      } else {
        filterProductsBySku(query);
      }
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [query, inputMode, cart]);

  const subtotal = cart.reduce((acc: number, item: any) => {
    return acc + (item.sale_price * item.quantity);
  }, 0);

  const discountedPrice = subtotal - discountAmount;

  return (
    <Layout>
      <div className="w-full h-full flex flex-row gap-4 ">
        <div className="flex-[1.5]">
          <Card className="w-full h-auto py-4 relative">
            <div className="flex justify-evenly items-center gap-6 p-6">
              <div className="sm:col-span-3 w-full">
                <div className="flex flex-col space-y-1.5">
                  <Label htmlFor="salesman">Salesman</Label>
                  <Select
                    value={selectedSalesman}
                    onValueChange={(e) => setSelectedSalesman(e)}
                  >
                    <SelectTrigger id="salesman">
                      <SelectValue placeholder="Select a salesman" />
                    </SelectTrigger>
                    <SelectContent position="popper" className="bg-white">
                      <SelectGroup>
                        {salesman?.map((item: any, index: number) => (
                          <SelectItem
                            key={index}
                            value={item.id}
                            className="hover:bg-secondary hover:text-white cursor-pointer rounded-md"
                          >
                            {item.first_name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="sm:col-span-3 w-full">
                <div className="flex flex-col space-y-1.5">
                  <Label htmlFor="customer">Customer</Label>
                  <Select
                    value={selectedCustomer}
                    onValueChange={(e) => setSelectedCustomer(e)}
                  >
                    <SelectTrigger id="customer">
                      <SelectValue placeholder="Select a customer" />
                    </SelectTrigger>
                    <SelectContent position="popper" className="bg-white">
                      <SelectGroup>
                        {customer?.map((item: any, index: number) => (
                          <SelectItem
                            key={index}
                            value={item.id}
                            className="hover:bg-secondary hover:text-white cursor-pointer rounded-md"
                          >
                            {item.first_name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="sm:col-span-6 w-full">
                <div className="flex flex-col space-y-1.5">
                  <Label htmlFor="name">Scan an Item</Label>

                  <div className="relative">
                    <Input
                      id="name"
                      value={query}
                      placeholder={inputMode === "scan" ? "Scan a product" : "Enter product reference"}
                      onChange={(e) => setQuery(e.target.value)}
                      onFocus={() => inputMode === "manual" && query && setShowSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                    />
                    {inputMode === "manual" && showSuggestions && suggestions.length > 0 && (
                      <div className="absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow-lg mt-1 max-h-60 overflow-y-auto">
                        {suggestions.map((product: any, index: number) => (
                          <div
                            key={index}
                            className="px-4 py-2 hover:bg-gray-100 cursor-pointer border-b border-gray-200"
                            onClick={() => {
                              try {
                                // Add selected product to cart
                                const variation_ids = product?.variation_ids ? JSON.parse(product?.variation_ids) : [];
                                const ids = variation_ids;

                                let findVariation = null;
                                let findColor = null;

                                if (ids?.length > 0) {
                                  findVariation = product.product?.productVariations?.find(
                                    (item: any) => item?.id == ids[0]?.variation_id
                                  );
                                  findColor = product.product?.productColors?.find(
                                    (item: any) => item?.id == ids[0]?.color_id
                                  );
                                }

                                // Check if the item is already in the cart
                                const existingItemIndex = cart.findIndex(item => item.sku === product.sku);
                                if (existingItemIndex === -1) {
                                  // Add new item if not in cart
                                  const newItem = {
                                    ...product,
                                    quantity: 1,
                                    units: product?.product?.unit?.operator_value ? JSON.parse(product.product.unit.operator_value) : 1,
                                    title: product?.product?.title || 'Unknown Product',
                                    color: findColor,
                                    variation: findVariation,
                                  };
                                  setCart((prevCart) => [...prevCart, newItem]);
                                  toast.success('Product added to cart');
                                } else {
                                  // Increase quantity if item already exists in cart
                                  const updatedCart = [...cart];
                                  updatedCart[existingItemIndex].quantity += 1;
                                  setCart(updatedCart);
                                  toast.success('Product quantity increased');
                                }
                                setQuery("");
                                setShowSuggestions(false);
                              } catch (error) {
                                console.error('Error adding product to cart:', error);
                                toast.error('Failed to add product to cart');
                              }
                            }}
                          >
                            <div className="flex justify-between items-center">
                              <div>
                                <div className="font-medium">{product.product?.title}</div>
                                <div className="text-sm text-gray-500">
                                  Reference: {product.sku} |
                                  {product.product?.productColors?.length > 0 && (
                                    <span> Color: {product.product.productColors.find(

                                      (c: any) => c.id === JSON.parse(product.variation_ids)[0]?.color_id
                                    )?.title || 'N/A'} | </span>
                                  )}
                                  {product.product?.productVariations?.length > 0 && (
                                    <span> Size: {product.product.productVariations.find(
                                      (v: any) => v.id === JSON.parse(product.variation_ids)[0]?.variation_id
                                    )?.title || 'N/A'}</span>
                                  )}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-medium">{user?.business?.currency} {product.sale_price}</div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

              </div>

            </div>
            <div className="flex space-x-2 justify-end     w-[86%]">
              <input
                type="radio"
                id="scan"
                checked={inputMode === "scan"}
                onChange={() => setInputMode("scan")}
              />
              <label htmlFor="scan">Scan</label>

              <input
                type="radio"
                id="manual"
                checked={inputMode === "manual"}
                onChange={() => {
                  setInputMode("manual");
                  fetchPurchaseDetails();
                }}
              />
              <label htmlFor="manual">Manual</label>
            </div>

            <Card className="m-6">
              <CartItems
                cart={cart}
                handleDecrease={handleDecrease}
                handleIncrease={handleIncrease}
              />
            </Card>

            <CardFooter className="border-t pt-5 w-full mt-10">
              <div className="flex flex-1 flex-col gap-2 text-base font-medium w-full">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span><span className="uppercase">{user?.business?.currency}</span> {" "}{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Discount</span>
                  <span>- <span className="uppercase">{user?.business?.currency}</span> {" "}{discountAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Discounted Price</span>
                  <span><span className="uppercase">{user?.business?.currency}</span> {" "}{discountedPrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax</span>
                  <span>+ <span className="uppercase">{user?.business?.currency}</span> {" "}{taxAmount ? taxAmount.toFixed(2) : "0.00"}</span>
                </div>
                <hr className="my-2 border-gray-300" />
                <div className="flex justify-between text-lg font-bold">
                  <span>Total</span>
                  <span><span className="uppercase">{user?.business?.currency}</span> {" "}{(amount + taxAmount).toFixed(2)}</span>
                </div>
              </div>
            </CardFooter>

          </Card>
        </div>
        <div className="flex-[0.6]">
          <div className="grid grid-cols-2 gap-4 mb-5">
            <CategoryDrawer />
            <BrandDrawer />
          </div>
          <Pay cart={cart} discount={discountAmount} subtotal={subtotal} discountedPrice={discountedPrice} />
        </div>
      </div>
    </Layout>
  );
};

export default Cart;
