import Layout from "@/layout/layout";
import { useEffect, useMemo, useState } from "react";
import { Card, CardFooter, CardHeader } from "@/components/card";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
} from "@/components/dropdown-menu";
import { Button } from "@/components/button";
import { Label } from "@/components/label";
import { Link, useParams, useNavigate } from "react-router-dom";
import apiCall from "@/config/apiCall";
import { ColorRing } from "react-loader-spinner";
import useStateContainer from "@/hooks/useStateContainer";
import useFunctions from "@/hooks/useFunction";
import { Input } from "@/components/input";
import { Checkbox } from "@/components/checkbox";
import moment from "moment";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/select";
import { MultiSelect } from "@/components/multi-select";
import SearchInput from "@/components/SearchInput";
import { DatePicker } from "@/components/datepicker";

const EditPurchase = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { productPurchase, setProductPurchase, handleChange } =
    useStateContainer();
  const [branch, setBranch] = useState([]);
  const [supplier, setSupplier] = useState([]);
  const [products, setProducts] = useState([]);
  const [purchasedetails, setPurchaseDetails] = useState([]);
  const [units, setUnits] = useState([]);
  const [discount, setDiscount] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { handleUpdate } = useFunctions();
  const [isUpdating, setIsUpdating] = useState(false);
  const [selectedArr, setSelectedArr] = useState([]);

  useEffect(() => {
    (async () => {
      try {
        const branchResponse = await apiCall(
          "get",
          "/backend/branch",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const supplierResponse = await apiCall(
          "get",
          "/backend/supplier",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const discountResponse = await apiCall(
          "get",
          "/backend/discount",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const productResponse = await apiCall(
          "get",
          "/backend/product",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const unitResponse = await apiCall(
          "get",
          "/backend/unit",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const getpurchaseById = await apiCall(
          "get",
          `/backend/productPurchase/${id}`,
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );

        if (branchResponse?.code === 200) {
          setBranch(branchResponse.data?.rows);
          if (supplierResponse?.code === 200) {
            setSupplier(supplierResponse.data?.rows);
          }
          if (unitResponse?.code === 200) {
            setUnits(unitResponse.data?.rows);
          }
          if (productResponse?.code === 200) {
            setProducts(productResponse.data?.rows);
          }
          if (discountResponse?.code == 200) {
            setDiscount(discountResponse.data?.rows);
          }
          if (getpurchaseById?.code === 200) {
            setProductPurchase({
              ...productPurchase,
              reference_no: getpurchaseById?.data?.reference_no,
              purchase_date: moment(
                getpurchaseById?.data?.purchase_date
              ).format("DD-MM-YYYY"),
              purchase_status: getpurchaseById?.data?.purchase_status,
              additional_notes: getpurchaseById?.data?.additional_notes,
              branch_id: getpurchaseById?.data?.branch_id,
              supplier_id: getpurchaseById?.data?.supplier_id,
              purchase_details: getpurchaseById?.data?.productPurchases,
              status: getpurchaseById?.data?.status == 1 ? true : false,
            });
          }
          setLoading(false);
        }
      } catch (error) {
        setLoading(false);
        setError(error.message);
      }
    })();
  }, [id]);

  useMemo(() => {
    if (productPurchase?.purchase_details?.length > 0) {
      const getMatchedProduct = products?.filter((obj1: any) =>
        productPurchase?.purchase_details?.some(
          (obj2) => obj2?.product_id === obj1?.id
        )
      );
      const variations = getMatchedProduct.flatMap((group) =>
        group?.productVariations?.map((data) => data)
      );
      const colors = getMatchedProduct.flatMap((group) =>
        group?.productColors?.map((data) => data)
      );
      const variationIds = productPurchase?.purchase_details?.map((obj) => {
        let parseIds = JSON.parse(obj?.variation_ids);
        return parseIds[0]?.variation_id;
      });
      const uniqueIds = [...new Set(variationIds)];
      const notEqualVariations = variations?.filter(
        (variant) => !uniqueIds?.some((id) => id === variant?.id)
      );
      let arr = [...productPurchase?.purchase_details];
      for (let i = 0; i < getMatchedProduct?.length; i++) {
        for (let j = 0; j < notEqualVariations?.length; j++) {
          const findMatchedObj = getMatchedProduct[i]?.productVariations?.find(
            (variant) => variant?.id === notEqualVariations[j]?.id
          );
          for (let k = 0; k < colors?.length; k++) {
            arr.push({
              id: "",
              variation_ids: `[{"variation_id": ${findMatchedObj.id}, "color_id": ${colors[k]?.id}}]`,
              net_cost: getMatchedProduct[i]?.sale_price * 1,
              cost_price: getMatchedProduct[i]?.cost_price,
              sale_price: getMatchedProduct[i]?.sale_price,
              product: getMatchedProduct[i],
              quantity: 1,
              sku: "",
              status: 1,
              file: null,
              total_units: "1",
              product_id: getMatchedProduct[i]?.id,
              purchase_id: id,
            });
          }
        }
      }
      setSelectedArr(arr);
    }
  }, [productPurchase?.purchase_details]);
  // console.log("selectedArr", selectedArr);
  // console.log("productPurchase", productPurchase?.purchase_details);

  return (
    <Layout>
      <div className="container">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-borderColor">
            <h2 className="text-primary text-2xl font-semibold">
              Edit Purchase
            </h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-primary">
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white">
                <DropdownMenuGroup>
                  <DropdownMenuItem className="hover:bg-black hover:text-white rounded-md">
                    <Link to="/purchase/purchases">All Purchasess</Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardHeader>
          <div className="p-4">
            {loading ? (
              error ? (
                <div>{error}</div>
              ) : (
                <div className="flex justify-center py-5">
                  <ColorRing
                    visible={true}
                    height="80"
                    width="80"
                    ariaLabel="color-ring-loading"
                    colors={[
                      "#0F172A",
                      "#0F172A",
                      "#0F172A",
                      "#0F172A",
                      "#0F172A",
                    ]}
                  />
                </div>
              )
            ) : (
              <div className="input-fields grid grid-cols-3 gap-3">
                {Object.entries(productPurchase)?.map(([key, value], index) => {
                  switch (key) {
                    case "branch_id":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Branch</Label>
                          <Select
                            value={productPurchase.branch_id}
                            onValueChange={(e) =>
                              handleChange("productPurchase", "branch_id", e)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select a branch" />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                              <SelectGroup>
                                {branch?.map((item: any, index: number) => (
                                  <SelectItem
                                    key={index}
                                    value={item.id}
                                    className="hover:bg-secondary hover:text-white cursor-pointer rounded-md"
                                  >
                                    {item.title}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </div>
                      );
                    case "supplier_id":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Supplier</Label>
                          <Select
                            value={productPurchase.supplier_id}
                            onValueChange={(e) =>
                              handleChange("productPurchase", "supplier_id", e)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select a supplier" />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                              <SelectGroup>
                                {supplier?.map((item: any, index: number) => (
                                  <SelectItem
                                    key={index}
                                    value={item.id}
                                    className="hover:bg-secondary hover:text-white cursor-pointer rounded-md"
                                  >
                                    {item.name}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </div>
                      );
                    case "status":
                      return (
                        <div
                          className="field flex items-center col-span-3"
                          key={index}
                        >
                          <Checkbox
                            id={key}
                            checked={value}
                            onClick={() =>
                              setProductPurchase({
                                ...productPurchase,
                                [key]: !productPurchase.status,
                              })
                            }
                          />
                          <Label htmlFor={key} className="capitalize ml-2">
                            {key}
                          </Label>
                        </div>
                      );
                    case "reference_no":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Reference no</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange(
                                "productPurchase",
                                key,
                                e.target.value
                              )
                            }
                          />
                        </div>
                      );
                    case "purchase_date":
                      return (
                        <div
                          className="field flex flex-col mt-[7px]"
                          key={index}
                        >
                          <Label htmlFor="purchase_date" className="mb-1">
                            Purchase Date
                          </Label>
                          <DatePicker
                            mode="single"
                            date={productPurchase.purchase_date}
                            setDate={(selectedDate) => {
                              handleChange(
                                "productPurchase",
                                "purchase_date",
                                selectedDate
                              );
                            }}
                            className="rounded-md border"
                          />
                        </div>
                      );
                    case "purchase_status":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Purchase Status</Label>
                          <Select
                            value={productPurchase.purchase_status}
                            onValueChange={(e) =>
                              handleChange("productPurchase", key, e)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select a status" />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                              <SelectGroup>
                                {["pending", "not completed", "completed"]?.map(
                                  (item: any, index: number) => (
                                    <SelectItem
                                      key={index}
                                      value={item}
                                      className="hover:bg-secondary hover:text-white cursor-pointer rounded-md"
                                    >
                                      {item}
                                    </SelectItem>
                                  )
                                )}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </div>
                      );
                    case "additional_notes":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Additional Notes</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange(
                                "productPurchase",
                                key,
                                e.target.value
                              )
                            }
                          />
                        </div>
                      );
                    case "purchase_details":
                      return (
                        <div className="mt-4 col-span-3">
                          <SearchInput
                            onSearch={handleChange}
                            options={products}
                            type="update"
                            label="Purchase Details"
                            productId={products}
                            setProductId={setProducts}
                            discount={discount}
                            purchasedetails={purchasedetails}
                            unit={units}
                            setPurchaseDetails={setPurchaseDetails}
                            selectedPurchaseDetails={selectedArr}
                          />
                        </div>
                      );

                    default:
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="" className="capitalize">
                            {key}
                          </Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange(
                                "productPurchase",
                                key,
                                e.target.value
                              )
                            }
                          />
                        </div>
                      );
                  }
                })}
              </div>
            )}
          </div>
          <CardFooter className="flex justify-end">
            <Button
              variant="outline"
              className="text-white bg-primary mr-3 flex items-center gap-2 w-[100px]"
              disabled={isUpdating}
              onClick={async () => {
                setIsUpdating(true);
                const updatedPurchase = {
                  ...productPurchase,
                  purchase_details: JSON.stringify(purchasedetails),
                };
                await handleUpdate(
                  "productPurchase",
                  "formdata",
                  "put",
                  `/backend/productPurchase/${id}`,
                  updatedPurchase,
                  "/purchase/purchases"
                );
                setIsUpdating(false);
              }}
            >
              {isUpdating ? (
                <ColorRing
                  visible={true}
                  colors={[
                    "#ffffff",
                    "#ffffff",
                    "#ffffff",
                    "#ffffff",
                    "#ffffff",
                  ]}
                  wrapperStyle={{
                    width: "30px",
                    height: "30px",
                  }}
                />
              ) : (
                "Update"
              )}
            </Button>
            <Button
              variant="outline"
              className="text-white bg-red-500"
              onClick={() => navigate("/purchase/purchases")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default EditPurchase;
