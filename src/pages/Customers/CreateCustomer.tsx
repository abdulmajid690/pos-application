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
import { Eye, EyeOff } from "lucide-react";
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

const CreateCustomer = () => {
  const [branch, setBranch] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { customer, setCustomer, handleChange } = useStateContainer();
  const { handleCreate } = useFunctions();
  const navigate = useNavigate();
  const [isloading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const response = await apiCall(
          "get",
          "/backend/branch",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        if (response?.code == 200) {
          setLoading(false);
          setBranch(response.data?.rows);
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
              Create Customer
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
                    <Link to="/customer/customers">All Customers</Link>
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
                {Object.entries(customer)?.map(([key, value], index) => {
                  switch (key) {
                    case "branch_id":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Branch</Label>
                          <Select
                            value={customer.branch_id}
                            onValueChange={(e) =>
                              handleChange("customer", "branch_id", e)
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
                    case "first_name":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">First Name</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("customer", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "last_name":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Last Name</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("customer", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "license_no":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">License No</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("customer", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "id_number":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Id No</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("customer", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "fcm_token":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Fcm Token</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("customer", key, e.target.value)
                            }
                          />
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
                              handleChange("customer", key, e.target.value)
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

                    case "is_active":
                      return (
                        <div className="field flex items-center" key={index}>
                          <Checkbox
                            id={key}
                            checked={value}
                            onClick={() =>
                              setCustomer({
                                ...customer,
                                [key]: !customer.is_active,
                              })
                            }
                          />
                          <Label htmlFor={key} className="capitalize ml-2">
                            {key}
                          </Label>
                        </div>
                      );

                    case "is_online":
                      return (
                        <div className="field flex items-center" key={index}>
                          <Checkbox
                            id={key}
                            checked={value}
                            onClick={() =>
                              setCustomer({
                                ...customer,
                                [key]: !customer.is_online,
                              })
                            }
                          />
                          <Label htmlFor={key} className="capitalize ml-2">
                            {key}
                          </Label>
                        </div>
                      ); 
                      case "pre_selected":
                      return (
                        <div className="field flex items-center" key={index}>
                          <Checkbox
                            id={key}
                            checked={value}
                            onClick={() =>
                              setCustomer({
                                ...customer,
                                [key]: !customer.pre_selected,
                              })
                            }
                          />
                          <Label htmlFor={key} className="capitalize ml-2">
                            {key}
                          </Label>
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
                              setCustomer({
                                ...customer,
                                file: {
                                  imageFile: e.target.files[0],
                                  name: e.target.value,
                                },
                              })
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
                              handleChange("customer", key, e.target.value)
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
                await handleCreate(
                  "customer",
                  "formdata",
                  "post",
                  "/backend/customer",
                  customer,
                  "/customer/customers"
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
              onClick={() => navigate("/customer/customers")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default CreateCustomer;
