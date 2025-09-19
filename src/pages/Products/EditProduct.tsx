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
import { Link, useParams, useNavigate } from "react-router-dom";
import apiCall from "@/config/apiCall";
import { ColorRing } from "react-loader-spinner";
import useStateContainer from "@/hooks/useStateContainer";
import useFunctions from "@/hooks/useFunction";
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

const EditProduct = () => {
  const { id } = useParams();
  const navigate = useNavigate();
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
  const { handleUpdate } = useFunctions();
    const [isUpdating, setIsUpdating] = useState(false);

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
        const productResponse = await apiCall(
          "get",
          `/backend/product/${id}`,
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const variationsResponse = await apiCall(
          "get",
          "/backend/variant",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const colorsResponse = await apiCall(
          "get",
          "/backend/color",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );

        if (brandResponse?.code === 200) {
          setBrand(brandResponse.data?.rows);
        }
        if (categoryResponse?.code === 200) {
          setCategory(categoryResponse.data?.rows);
        }
        if (taxResponse?.code === 200) {
          setTax(taxResponse.data?.rows);
        }
        if (unitResponse?.code === 200) {
          setUnit(unitResponse.data?.rows);
        }
        if (discountResponse?.code === 200) {
          setDiscount(discountResponse.data?.rows);
        }
        if (productResponse?.code === 200) {
          const productData = productResponse.data;
          setProduct({
            title: productData.title || "",
            description: productData.description || "",
            description_for_invoice: productData.description_for_invoice || "",
            delivery_description: productData.delivery_description || "",
            shipment_description: productData.shipment_description || "",
            return_description: productData.return_description || "",
            sku: productData.sku || "",
            cost_price: productData.cost_price || 0,
            sale_price: productData.sale_price || 0,
            alert_quantity: productData.alert_quantity || 0,
            remaining_quantity: productData.remaining_quantity || 0,
            featured: productData.featured === 1,
            status: productData.status === 1,
            variation_ids:
              productData.productVariations.map((variation) => variation.id) ||
              [],
            color_ids: productData.productColors.map((color) => color.id) || [],
            category_id: productData.category_id || null,
            brand_id: productData.brand_id || null,
            unit_id: productData.unit_id || null,
            file: null,
          });
        }
        if (variationsResponse?.code === 200) {
          const updatedVariations = variationsResponse.data?.rows.map(
            (variation) => ({
              label: variation.title,
              value: variation.id,
            })
          );
          setVariations(updatedVariations);
        }
        if (colorsResponse?.code === 200) {
          const updatedColors = colorsResponse.data?.rows.map((color) => ({
            label: color.title,
            value: color.id,
          }));
          setColors(updatedColors);
        }

        setLoading(false);
      } catch (error) {
        setLoading(false);
        setError(error.message);
      }
    })();
  }, [id]);

  return (
    <Layout>
      <div className="container">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-borderColor">
            <h2 className="text-primary text-2xl font-semibold">
              Edit Product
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
                  {/* Title */}
                  <div className="field">
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={product.title}
                      onChange={(e) =>
                        handleChange("product", "title", e.target.value)
                      }
                    />
                  </div>

                  {/* Description */}
                  <div className="field">
                    <Label htmlFor="description">Description</Label>
                    <Input
                      id="description"
                      value={product.description}
                      onChange={(e) =>
                        handleChange("product", "description", e.target.value)
                      }
                    />
                  </div>

                  {/* Description for Invoice */}
                  <div className="field">
                    <Label htmlFor="description_for_invoice">
                      Description for Invoice
                    </Label>
                    <Input
                      id="description_for_invoice"
                      value={product.description_for_invoice}
                      onChange={(e) =>
                        handleChange(
                          "product",
                          "description_for_invoice",
                          e.target.value
                        )
                      }
                    />
                  </div>

                  {/* Delivery Description */}
                  <div className="field">
                    <Label htmlFor="delivery_description">
                      Delivery Description
                    </Label>
                    <Input
                      id="delivery_description"
                      value={product.delivery_description}
                      onChange={(e) =>
                        handleChange(
                          "product",
                          "delivery_description",
                          e.target.value
                        )
                      }
                    />
                  </div>

                  {/* Shipment Description */}
                  <div className="field">
                    <Label htmlFor="shipment_description">
                      Shipment Description
                    </Label>
                    <Input
                      id="shipment_description"
                      value={product.shipment_description}
                      onChange={(e) =>
                        handleChange(
                          "product",
                          "shipment_description",
                          e.target.value
                        )
                      }
                    />
                  </div>

                  {/* Return Description */}
                  <div className="field">
                    <Label htmlFor="return_description">
                      Return Description
                    </Label>
                    <Input
                      id="return_description"
                      value={product.return_description}
                      onChange={(e) =>
                        handleChange(
                          "product",
                          "return_description",
                          e.target.value
                        )
                      }
                    />
                  </div>

                  {/* SKU */}
                  <div className="field">
                    <Label htmlFor="sku">SKU</Label>
                    <Input
                      id="sku"
                      value={product.sku}
                      onChange={(e) =>
                        handleChange("product", "sku", e.target.value)
                      }
                    />
                  </div>

                  {/* Cost Price */}
                  <div className="field">
                    <Label htmlFor="cost_price">Cost Price</Label>
                    <Input
                      id="cost_price"
                      type="number"
                      value={product.cost_price}
                      onChange={(e) =>
                        handleChange("product", "cost_price", e.target.value)
                      }
                    />
                  </div>

                  {/* Sale Price */}
                  <div className="field">
                    <Label htmlFor="sale_price">Sale Price</Label>
                    <Input
                      id="sale_price"
                      type="number"
                      value={product.sale_price}
                      onChange={(e) =>
                        handleChange("product", "sale_price", e.target.value)
                      }
                    />
                  </div>

                  {/* Alert Quantity */}
                  <div className="field">
                    <Label htmlFor="alert_quantity">Alert Quantity</Label>
                    <Input
                      id="alert_quantity"
                      type="number"
                      value={product.alert_quantity}
                      onChange={(e) =>
                        handleChange(
                          "product",
                          "alert_quantity",
                          e.target.value
                        )
                      }
                    />
                  </div>

                  {/* Remaining Quantity */}
                  <div className="field">
                    <Label htmlFor="remaining_quantity">
                      Remaining Quantity
                    </Label>
                    <Input
                      id="remaining_quantity"
                      type="number"
                      value={product.remaining_quantity}
                      onChange={(e) =>
                        handleChange(
                          "product",
                          "remaining_quantity",
                          e.target.value
                        )
                      }
                    />
                  </div>

                  {/* Brand ID */}
                  <div className="field">
                    <Label htmlFor="brand_id">Brand</Label>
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
                          {brand?.map((item, index) => (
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

                  {/* Category ID */}
                  <div className="field">
                    <Label htmlFor="category_id">Category</Label>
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
                          {category?.map((item, index) => (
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

                  {/* Tax ID */}
                  {/* <div className="field">
                    <Label htmlFor="tax_id">Tax</Label>
                    <Select
                      value={product.tax_id}
                      onValueChange={(e) =>
                        handleChange("product", "tax_id", e)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a tax" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectGroup>
                          {tax?.map((item, index) => (
                            <SelectItem
                              key={index}
                              value={item.id}
                              className="hover:bg-secondary hover:text-white cursor-pointer rounded-md"
                            >
                              {item.tax_title}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div> */}

                  {/* Unit ID */}
                  <div className="field">
                    <Label htmlFor="unit_id">Unit</Label>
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
                          {unit?.map((item, index) => (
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

                  {/* Discount ID */}
                  {/* <div className="field">
                    <Label htmlFor="discount_id">Discount</Label>
                    <Select
                      value={product.discount_id}
                      onValueChange={(e) =>
                        handleChange("product", "discount_id", e)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a discount" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectGroup>
                          {discount?.map((item, index) => (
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
                  </div> */}

                  {/* Variation IDs */}
                  <div className="field">
                    <Label htmlFor="variation_ids">Variations</Label>
                    <MultiSelect
                      options={variations}
                      onValueChange={(selected) =>
                        setProduct({
                          ...product,
                          variation_ids: selected,
                        })
                      }
                      value={product?.variation_ids}
                      defaultValue={product?.variation_ids}
                      placeholder="Select variations..."
                      variant="inverted"
                      animation={2}
                    />
                  </div>

                  {/* Color IDs */}
                  <div className="field">
                    <Label htmlFor="color_ids">Colors</Label>
                    <MultiSelect
                      options={colors}
                      onValueChange={(selected) =>
                        setProduct({ ...product, color_ids: selected })
                      }
                      value={product.color_ids} // Bind to the state
                      defaultValue={product?.color_ids}
                      placeholder="Select colors..."
                      variant="inverted"
                      animation={2}
                    />
                  </div>

                  {/* File Input */}
                  <div className="field">
                    <Label htmlFor="file">File</Label>
                    <Input
                      type="file"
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
                </div>

                {/* Featured Checkbox */}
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

                  {/* Status Checkbox */}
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
            className="text-white bg-primary mr-3 flex items-center gap-2 w-[100px]"
              disabled={isUpdating}
              onClick={async () => {
                setIsUpdating(true);
                await handleUpdate(
                        "product",
                        "formdata",
                        "put",
                        `/backend/product/${id}`,
                        product,
                        "/product/products"
                      )
                setIsUpdating(false);
              }}
            >
              {isUpdating ? (
                <ColorRing
                  visible={true}
                  colors={["#ffffff", "#ffffff", "#ffffff", "#ffffff", "#ffffff"]}
                  wrapperStyle={{
                    width:"30px",
                    height:"30px"
                  }}
                />
              ) : (
                "Update"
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

export default EditProduct;
