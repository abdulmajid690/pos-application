import Layout from "@/layout/layout";
import { useEffect, useState } from "react";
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
import useValidation from "@/hooks/useValidation";
import { Input } from "@/components/input";
import { Checkbox } from "@/components/checkbox";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/select";
import { MultiSelect } from "@/components/multi-select";

const CreateProduct = () => {
  const [brand, setBrand] = useState([]);
  const [category, setCategory] = useState([]);
  const [tax, setTax] = useState([]);
  const [unit, setUnit] = useState([]);
  const [discount, setDiscount] = useState([]);
  const [variations, setVariations] = useState([]);
  const [colors, setColors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { product, setProduct, handleChange } = useStateContainer();
  const { handleCreate } = useFunctions();
  const navigate = useNavigate();
  const [isloading, setIsLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const brandResponse = await apiCall(
          "get",
          "/backend/brand",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const categoryResponse = await apiCall(
          "get",
          "/backend/category",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const taxResponse = await apiCall(
          "get",
          "/backend/taxSetting",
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
        const discountResponse = await apiCall(
          "get",
          "/backend/discount",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const variationResponse = await apiCall(
          "get",
          "/backend/variant",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const colorResponse = await apiCall(
          "get",
          "/backend/color",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        if (brandResponse?.code == 200) {
          setBrand(brandResponse.data?.rows);
          if (variationResponse?.code == 200) {
            let updatedVariants = variationResponse.data?.rows?.map(
              (variant: any) => {
                return { label: variant?.title, value: variant?.id };
              }
            );
            setVariations(updatedVariants);
            if (colorResponse?.code == 200) {
              let updatedColors = colorResponse.data?.rows?.map(
                (color: any) => {
                  return { label: color?.title, value: color?.id };
                }
              );
              setColors(updatedColors);
              if (categoryResponse?.code == 200) {
                setCategory(categoryResponse.data?.rows);
                if (taxResponse?.code == 200) {
                  setTax(taxResponse.data?.rows);
                  if (unitResponse?.code == 200) {
                    setUnit(unitResponse.data?.rows);
                    if (discountResponse?.code == 200) {
                      setLoading(false);
                      setDiscount(discountResponse.data?.rows);
                    }
                  }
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
              Create Product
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
                    <Link to="/product/products">All Products</Link>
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
              <>
                <div className="input-fields grid grid-cols-3 gap-3">
                  {Object.entries(product)?.map(([key, value], index) => {
                    if (key === "featured" || key === "status") {
                      return null;
                    }
                    switch (key) {
                      case "brand_id":
                        return (
                          <div className="field" key={index}>
                            <Label htmlFor="">Brand</Label>
                            <Select
                              value={product.brand_id}
                              onValueChange={(e) =>
                                handleChange("product", "brand_id", e)
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select a brand" />
                              </SelectTrigger>
                              <SelectContent className="bg-white">
                                <SelectGroup>
                                  {brand?.map((item: any, index: number) => (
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
                      case "category_id":
                        return (
                          <div className="field" key={index}>
                            <Label htmlFor="">Category</Label>
                            <Select
                              value={product.category_id}
                              onValueChange={(e) =>
                                handleChange("product", "category_id", e)
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select a category" />
                              </SelectTrigger>
                              <SelectContent className="bg-white">
                                <SelectGroup>
                                  {category?.map((item: any, index: number) => (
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
                      case "unit_id":
                        return (
                          <div className="field" key={index}>
                            <Label htmlFor="">Unit</Label>
                            <Select
                              value={product.unit_id}
                              onValueChange={(e) =>
                                handleChange("product", "unit_id", e)
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select a unit" />
                              </SelectTrigger>
                              <SelectContent className="bg-white">
                                <SelectGroup>
                                  {unit?.map((item: any, index: number) => (
                                    <SelectItem
                                      key={index}
                                      value={item.id}
                                      className="hover:bg-secondary hover:text-white cursor-pointer rounded-md"
                                    >
                                      {item.title || item.name}
                                    </SelectItem>
                                  ))}
                                </SelectGroup>
                              </SelectContent>
                            </Select>
                          </div>
                        );
                      case "description_for_invoice":
                        return (
                          <div className="field" key={index}>
                            <Label htmlFor="">Description Invoice</Label>
                            <Input
                              value={value}
                              onChange={(e) =>
                                handleChange("product", key, e.target.value)
                              }
                            />
                          </div>
                        );
                      case "delivery_description":
                        return (
                          <div className="field" key={index}>
                            <Label htmlFor="">Delivery Description</Label>
                            <Input
                              value={value}
                              onChange={(e) =>
                                handleChange("product", key, e.target.value)
                              }
                            />
                          </div>
                        );

                      case "shipment_description":
                        return (
                          <div className="field" key={index}>
                            <Label htmlFor="">Shipment Description</Label>
                            <Input
                              value={value}
                              onChange={(e) =>
                                handleChange("product", key, e.target.value)
                              }
                            />
                          </div>
                        );

                      case "return_description":
                        return (
                          <div className="field" key={index}>
                            <Label htmlFor="">Return Description</Label>
                            <Input
                              value={value}
                              onChange={(e) =>
                                handleChange("product", key, e.target.value)
                              }
                            />
                          </div>
                        );
                      case "cost_price":
                        return (
                          <div className="field" key={index}>
                            <Label htmlFor="">Cost Price</Label>
                            <Input
                              value={value}
                              onChange={(e) =>
                                handleChange("product", key, e.target.value)
                              }
                            />
                          </div>
                        );
                      case "sale_price":
                        return (
                          <div className="field" key={index}>
                            <Label htmlFor="">Sale Price</Label>
                            <Input
                              value={value}
                              onChange={(e) =>
                                handleChange("product", key, e.target.value)
                              }
                            />
                          </div>
                        );
                      case "alert_quantity":
                        return (
                          <div className="field" key={index}>
                            <Label htmlFor="">Alert Quantity</Label>
                            <Input
                              value={value}
                              onChange={(e) =>
                                handleChange("product", key, e.target.value)
                              }
                            />
                          </div>
                        );
                      case "remaining_quantity":
                        return (
                          <div className="field" key={index}>
                            <Label htmlFor="">Remaining Quantity</Label>
                            <Input
                              value={value}
                              onChange={(e) =>
                                handleChange("product", key, e.target.value)
                              }
                            />
                          </div>
                        );

                      case "file":
                        return (
                          <div className="field" key={index}>
                            <Label htmlFor="" className="capitalize">
                              {key}
                            </Label>
                            <Input
                              type="file"
                              value={value?.name}
                              onChange={(e) =>
                                setProduct({
                                  ...product,
                                  file: {
                                    imageFile: e.target.files[0],
                                    name: e.target.value,
                                  },
                                })
                              }
                            />
                          </div>
                        );
                      case "variation_ids":
                        return (
                          <div className="field" key={index}>
                            <Label htmlFor="" className="capitalize">
                              Variations
                            </Label>
                            <MultiSelect
                              options={variations}
                              onValueChange={(e) =>
                                setProduct({
                                  ...product,
                                  variation_ids: e,
                                })
                              }
                              defaultValue={product?.variation_ids}
                              placeholder="Select Variations..."
                              variant="inverted"
                              animation={2}
                            />
                          </div>
                        );
                      case "color_ids":
                        return (
                          <div className="field" key={index}>
                            <Label htmlFor="" className="capitalize">
                              Colors
                            </Label>
                            <MultiSelect
                              options={colors}
                              onValueChange={(e) =>
                                setProduct({
                                  ...product,
                                  color_ids: e,
                                })
                              }
                              defaultValue={product?.color_ids}
                              placeholder="Select Colors..."
                              variant="inverted"
                              animation={2}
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
                                handleChange("product", key, e.target.value)
                              }
                            />
                          </div>
                        );
                    }
                  })}
                </div>
                <div className="flex items-center gap-6 mt-4">
                  <div className="flex items-center gap-1">
                    <Checkbox
                      id="featured"
                      checked={product.featured}
                      onClick={() =>
                        setProduct({ ...product, featured: !product.featured })
                      }
                    />
                    <Label htmlFor="featured" className="capitalize">
                      Featured
                    </Label>
                  </div>
                  <div className="flex items-center gap-1">
                    <Checkbox
                      id="status"
                      checked={product.status}
                      onClick={() =>
                        setProduct({ ...product, status: !product.status })
                      }
                    />
                    <Label htmlFor="status" className="capitalize">
                      Status
                    </Label>
                  </div>
                </div>
              </>
            )}
          </div>
          <CardFooter className="flex justify-end">
            <Button
              variant="outline"
              className="text-white bg-primary mr-3 flex items-center justify-center w-[80px]"
              disabled={isloading}
              onClick={async () => {
                setIsLoading(true);
                await handleCreate(
                  "product",
                  "formdata",
                  "post",
                  "/backend/product",
                  product,
                  "/product/products"
                );
                setIsLoading(false);
              }}
            >
              {isloading ? (
                <ColorRing
                  visible={true}
                  wrapperStyle={{
                    width: "30px",
                    height: "30px",
                  }}
                  ariaLabel="loading"
                  colors={[
                    "#ffffff",
                    "#ffffff",
                    "#ffffff",
                    "#ffffff",
                    "#ffffff",
                  ]}
                />
              ) : (
                "Create"
              )}
            </Button>
            <Button
              variant="outline"
              className="text-white bg-red-500"
              onClick={() => navigate("/product/products")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default CreateProduct;
