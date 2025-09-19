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
import times from "@/lib/times";

const EditUser = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [business, setBusiness] = useState([]);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { user, setUser, handleChange } = useStateContainer();
  const { handleUpdate } = useFunctions();
  const [isUpdating, setIsUpdating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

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
        const rolesResponse = await apiCall(
          "get",
          "/backend/role",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const getUserById = await apiCall(
          "get",
          `/backend/user/${id}`,
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );

        if (getUserById?.code === 200) {
          setUser({
            first_name: getUserById.data.first_name,
            last_name: getUserById.data.last_name,
            email: getUserById.data.email,
            password: "",
            pin: getUserById.data.pin,
            mobile: getUserById.data.mobile,
            address: getUserById.data.address,
            locality: getUserById.data.locality,
            postcode: getUserById.data.postcode,
            opening_time: getUserById.data.opening_time,
            role_id: getUserById.data.role_id,
            business_id: getUserById.data.business_id,
            is_active: getUserById?.data?.is_active == 1 ? true : false,
          });
        }

        if (businessResponse?.code === 200) {
          setBusiness(businessResponse.data?.rows);
        }
        if (rolesResponse?.code === 200) {
          setRoles(rolesResponse.data?.rows);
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
            <h2 className="text-primary text-2xl font-semibold">Edit User</h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-primary">
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white">
                <DropdownMenuGroup>
                  <DropdownMenuItem className="hover:bg-black hover:text-white rounded-md">
                    <Link to="/user/users">All Users</Link>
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
                {Object.entries(user)?.map(([key, value], index) => {
                  switch (key) {
                    case "business_id":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Business</Label>
                          <Select
                            value={user.business_id}
                            onValueChange={(e) =>
                              handleChange("user", "business_id", e)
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

                    case "first_name":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">First name</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("user", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "last_name":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Last name</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("user", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "role_id":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Role</Label>
                          <Select
                            value={user.role_id}
                            onValueChange={(e) =>
                              handleChange("user", "role_id", e)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select a role" />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                              <SelectGroup>
                                {roles?.map((item: any, index: number) => (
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
                    case "opening_time":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Opening time</Label>
                          <Select
                            value={user.opening_time}
                            onValueChange={(e) =>
                              handleChange("user", "opening_time", e)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select a Time" />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                              <SelectGroup>
                                {times?.map((val: any, index: number) => (
                                  <SelectItem
                                    key={index}
                                    value={val}
                                    className="hover:bg-secondary hover:text-white cursor-pointer rounded-md"
                                  >
                                    {val}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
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
                              setUser({ ...user, [key]: !user.is_active })
                            }
                          />
                          <Label htmlFor={key} className="capitalize ml-2">
                            {key}
                          </Label>
                        </div>
                      );
                    default:
                      return (
                        <div className="field relative" key={index}>
                          <Label htmlFor="" className="capitalize">
                            {key}
                          </Label>
                          {key === "password" ? (
                            <>
                              <Input
                                type={showPassword ? "text" : "password"}
                                value={value || ""}
                                autoComplete="new-password"
                                onChange={(e) =>
                                  handleChange("user", key, e.target.value)
                                }
                                className="pr-10"
                              />
                              <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute right-3 top-[70%] -translate-y-1/2 text-gray-500 hover:text-gray-700"
                              >
                                {showPassword ? (
                                  <EyeOff size={18} />
                                ) : (
                                  <Eye size={18} />
                                )}
                              </button>
                            </>
                          ) : (
                            <Input
                              value={value || ""}
                              autoComplete="off"
                              onChange={(e) =>
                                handleChange("user", key, e.target.value)
                              }
                            />
                          )}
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
              onClick={async () => {
                setIsUpdating(true);
                await handleUpdate(
                  "user",
                  "formdata",
                  "put",
                  `/backend/user/${id}`,
                  user,
                  "/user/users"
                );
                setIsUpdating(false);
              }}
              disabled={isUpdating}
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
              onClick={() => navigate("/user/users")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default EditUser;
