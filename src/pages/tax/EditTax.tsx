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

const EditTax = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [business, setBusiness] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { taxSetting, setTaxSetting, handleChange } = useStateContainer();
  const { handleUpdate } = useFunctions();
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const businessResponse = await apiCall(
          "get",
          "/backend/business",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const taxResponse = await apiCall(
          "get",
          `/backend/taxSetting/${id}`,
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );

        if (businessResponse?.code === 200) {
          setBusiness(businessResponse.data?.rows);
        }

        if (taxResponse?.code === 200) {
          const taxData = taxResponse.data;
          setTaxSetting({
            tax_title: taxData.tax_title || "",
            tax_amount: taxData.tax_amount || "",
            type: taxData.type || "exclusive", // Default to exclusive if not set
            is_default: taxData.is_default == 1 ? true : false,
            business_id: taxData.business_id || null,
            // Add any other fields you need to edit
          });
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
            <h2 className="text-primary text-2xl font-semibold">Edit Tax</h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-primary">
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white">
                <DropdownMenuGroup>
                  <DropdownMenuItem className="hover:bg-black hover:text-white rounded-md">
                    <Link to="/tax/taxes">All Taxes</Link>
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
                {/* Tax Title Field */}
                <div className="field">
                  <Label htmlFor="tax_title">Tax Title</Label>
                  <Input
                    id="tax_title"
                    value={taxSetting.tax_title}
                    onChange={(e) =>
                      handleChange("taxSetting", "tax_title", e.target.value)
                    }
                  />
                </div>

                {/* Tax Amount Field */}
                <div className="field">
                  <Label htmlFor="tax_amount">Tax Amount</Label>
                  <Input
                    id="tax_amount"
                    type="number"
                    value={taxSetting.tax_amount}
                    onChange={(e) =>
                      handleChange("taxSetting", "tax_amount", e.target.value)
                    }
                  />
                </div>

                {/* Tax Type Select */}
                <div className="field">
                  <Label htmlFor="type">Tax Type</Label>
                  <Select
                    value={taxSetting.type}
                    onValueChange={(e) => handleChange("taxSetting", "type", e)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a type" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectGroup>
                        <SelectItem
                          value="inclusive"
                          className="cursor-pointer"
                        >
                          Inclusive
                        </SelectItem>
                        <SelectItem
                          value="exclusive"
                          className="cursor-pointer"
                        >
                          Exclusive
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>

                {/* Business ID Select */}
                <div className="field">
                  <Label htmlFor="business_id">Business</Label>
                  <Select
                    value={taxSetting.business_id}
                    onValueChange={(e) =>
                      handleChange("taxSetting", "business_id", e)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a business" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectGroup>
                        {business?.map((item, index) => (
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

                {/* Default Checkbox */}
                <div className="field flex items-center col-span-3">
                  <Checkbox
                    id="is_default"
                    checked={taxSetting.is_default}
                    onClick={() =>
                      setTaxSetting({
                        ...taxSetting,
                        is_default: !taxSetting.is_default,
                      })
                    }
                  />
                  <Label htmlFor="is_default" className="capitalize ml-2">
                    Default
                  </Label>
                </div>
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
                await handleUpdate(
                  "taxSetting",
                  "formdata",
                  "put",
                  `/backend/taxSetting/${id}`,
                  taxSetting,
                  "/tax/taxes"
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
              onClick={() => navigate("/tax/taxes")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default EditTax;
