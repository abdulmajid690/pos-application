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
import { Eye, EyeOff } from "lucide-react";

const EditSupplier = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [business, setBusiness] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { supplier, setSupplier, handleChange } = useStateContainer();
  const { handleUpdate } = useFunctions();
  const [isUpdating, setIsUpdating] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const businessResponse = await apiCall("get", "/backend/business",{}, {}, {'x-access-token': JSON.parse(sessionStorage.getItem('token'))});
        const getSupplierById = await apiCall("get", `/backend/supplier/${id}`,{}, {}, {'x-access-token': JSON.parse(sessionStorage.getItem('token'))});

        if (getSupplierById?.code === 200) {
          setSupplier({
            name: getSupplierById.data.name,
            company: getSupplierById.data.company,
            email: getSupplierById.data.email,
            password: "",
            pin: getSupplierById.data.pin,
            mobile: getSupplierById.data.mobile,
            address: getSupplierById.data.address,
            locality: getSupplierById.data.locality,
            postcode: getSupplierById.data.postcode,
            vat_no: getSupplierById.data.vat_no,
            business_id: getSupplierById.data.business_id,
            is_active: getSupplierById?.data?.is_active == 1 ? true : false,
            
          });
        }

        if (businessResponse?.code === 200) {
          setBusiness(businessResponse.data?.rows);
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
              Edit Suppliers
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
                    <Link to="/supplier/suppliers">All Suppliers</Link>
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
                {Object.entries(supplier)?.map(([key, value], index) => {
                  switch (key) {
                    case "business_id":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Business</Label>
                          <Select
                            value={supplier.business_id}
                            onValueChange={(e) =>
                              handleChange("supplier", "business_id", e)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select a business" />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                              <SelectGroup>
                                {business?.map((item: any, index: number) => (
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
                      case "password":
                        return (
                          <div className="field relative" key={index}>
                            <Label htmlFor="password">Password</Label>
                            <Input
                              id="password"
                              name="password"
                              type={showPassword ? "text" : "password"}
                              value={value || ""}
                              autoComplete="new-password"
                              onChange={(e) =>
                                handleChange("supplier", key, e.target.value)
                              }
                              className="pr-10"
                            />
                            <div
                              onClick={() => setShowPassword(!showPassword)}
                              className="absolute right-3 top-[33px] cursor-pointer text-gray-500"
                            >
                              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </div>
                          </div>
                        );
                    case "vat_no":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Vat No</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("supplier", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "is_active":
                      return (
                        <div
                          className="field flex items-center col-span-3"
                          key={index}
                        >
                          <Checkbox
                            id={key}
                            checked={value}
                            onClick={() =>
                              setSupplier({
                                ...supplier,
                                [key]: !supplier.is_active,
                              })
                            }
                          />
                          <Label htmlFor={key} className="capitalize ml-2">
                            {key}
                          </Label>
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
                              handleChange("supplier", key, e.target.value)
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
    await handleUpdate(
            "supplier",
            "body",
            "put",
            `/backend/supplier/${id}`,
            supplier,
            "/supplier/suppliers"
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
              onClick={() => navigate("/supplier/suppliers")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default EditSupplier;
