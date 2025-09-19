import { useState, useEffect } from "react";
import Layout from "@/layout/layout";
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
import { Link, useNavigate } from "react-router-dom";
import apiCall from "@/config/apiCall";
import { ColorRing } from "react-loader-spinner";
import useStateContainer from "@/hooks/useStateContainer";
import useFunctions from "@/hooks/useFunction";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/select";
import { Input } from "@/components/input";
import { Checkbox } from "@/components/checkbox";
import SearchInput from "@/components/SearchInput";
import { DatePicker } from "@/components/datepicker";

const CreatePurchase = () => {
  const navigate = useNavigate();
  const [branches, setBranches] = useState([]);
  const [supplier, setSupplier] = useState([]);
  const [products, setProducts] = useState([]);
  const [units, setUnits] = useState([]);
  const [discount, setDiscount] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [purchasedetails, setPurchaseDetails] = useState([]);
  const { productPurchase, setProductPurchase, handleChange } =
    useStateContainer();
  const { handleCreate } = useFunctions();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [isloading, setIsLoading] = useState(false);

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
        const productResponse = await apiCall(
          "get",
          "/backend/product",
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
        const unitIdResponse = await apiCall(
          "get",
          "/backend/unit",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );

        if (branchResponse?.code == 200) {
          setBranches(branchResponse.data?.rows);
          if (supplierResponse?.code == 200) {
            setSupplier(supplierResponse.data?.rows);
            if (productResponse?.code == 200) {
              setProducts(productResponse.data?.rows);
              if (unitIdResponse?.code == 200) {
                setUnits(unitIdResponse.data?.rows);
                if (discountResponse?.code == 200) {
                  setLoading(false);
                  setDiscount(discountResponse.data?.rows);
                }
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

  return (
    <Layout>
      <div className="container">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-borderColor">
            <h2 className="text-primary text-2xl font-semibold">
              Create Purchase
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
                    <Link to="/purchase/purchases">All Purchases</Link>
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
                    wrapperStyle={{}}
                    wrapperClass="color-ring-wrapper"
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
                                {branches?.map((item: any, index: number) => (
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
                    case "purchase_details":
                      return (
                        <div className="mt-4 col-span-3">
                          <SearchInput
                            onSearch={handleChange}
                            options={products}
                            type=""
                            label="Purchase Details"
                            productId={products}
                            setProductId={setProducts}
                            discount={discount}
                            purchasedetails={purchasedetails}
                            unit={units}
                            setPurchaseDetails={setPurchaseDetails}
                            selectedPurchaseDetails={[]}
                          />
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
                        <div className="field flex flex-col mt-[7px]" key={index}>
                          <Label htmlFor="purchase_date" className="mb-1">Purchase Date</Label>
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
                                {['pending', 'not completed', 'completed']?.map((item: any, index: number) => (
                                  <SelectItem
                                    key={index}
                                    value={item}
                                    className="hover:bg-secondary hover:text-white cursor-pointer rounded-md"
                                  >
                                    {item}
                                  </SelectItem>
                                ))}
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
              className="text-white bg-primary mr-3 flex items-center justify-center w-[80px]"
              disabled={isloading}
              onClick={async () => {
                setIsLoading(true);
                const updatedPurchase = {
                  ...productPurchase,
                  purchase_details: JSON.stringify(purchasedetails),
                };
                await handleCreate(
                  "productPurchase",
                  "formdata",
                  "post",
                  "/backend/productPurchase",
                  updatedPurchase,
                  "/purchase/purchases"
                );
                setIsLoading(false);
              }}
            >
              {isloading ? (
                <ColorRing
                  visible={true}
                  wrapperStyle={{
                    width: "30px",
                    height: "30px"
                  }}
                  ariaLabel="loading"
                  colors={["#ffffff", "#ffffff", "#ffffff", "#ffffff", "#ffffff"]}
                />
              ) : (
                "Create"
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

export default CreatePurchase;
