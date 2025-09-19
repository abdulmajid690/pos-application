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
import { Link } from "react-router-dom";
import apiCall from "@/config/apiCall";
import { ColorRing } from "react-loader-spinner";
import useStateContainer from "@/hooks/useStateContainer";
import useFunctions from "@/hooks/useFunction";
import { Input } from "@/components/input";
import { Checkbox } from "@/components/checkbox";
import { useParams, useNavigate } from "react-router-dom";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/select";
import { MultiSelect } from "@/components/multi-select";

const EditBranch = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [business, setBusiness] = useState([]);
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState([]);
  const [error, setError] = useState("");
  const { branch, setBranch, handleChange } = useStateContainer();
  const { handleUpdate } = useFunctions();
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const response = await apiCall(
          "get",
          "/backend/business",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const userResponse = await apiCall(
          "get",
          "/backend/user",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const getBranchById = await apiCall(
          "get",
          `/backend/branch/${id}`,
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        if (getBranchById?.code == 200) {
          setBranch({
            code: getBranchById?.data?.code,
            title: getBranchById?.data?.title,
            company_name: getBranchById?.data?.company_name,
            address: getBranchById?.data?.address,
            contact_no: getBranchById?.data?.contact_no,
            web_url: getBranchById?.data?.web_url,
            email: getBranchById?.data?.email,
            user_ids: getBranchById?.data?.users?.map((user: any) => user?.id),
            business_id: getBranchById?.data?.business_id,
            file: null,
            status: getBranchById?.data?.status == 1 ? true : false,
          });
          if (response?.code == 200) {
            setBusiness(response.data?.rows);
            if (userResponse?.code == 200) {
              setLoading(false);

              setUser(
                userResponse.data?.rows?.map((user: any) => {
                  return {
                    label: `${user?.first_name} ${user?.last_name}`,
                    value: user?.id,
                  };
                })
              );
            }
          }
        }
      } catch (error: any) {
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
            <h2 className="text-primary text-2xl font-semibold">Edit Branch</h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-primary">
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white">
                <DropdownMenuGroup>
                  <DropdownMenuItem className="hover:bg-black hover:text-white rounded-md">
                    <Link to="/branch/branches">All Branches</Link>
                  </DropdownMenuItem>
                  {/* <DropdownMenuItem>
                    <Link to="/branch/create">Create Branch</Link>
                  </DropdownMenuItem> */}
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
                {Object.entries(branch)?.map(([key, value], index) => {
                  switch (key) {
                    case "business_id":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Business</Label>
                          <Select
                            value={branch.business_id}
                            onValueChange={(e) =>
                              handleChange("branch", "business_id", e)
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
                    case "user_ids":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="" className="capitalize">
                            Users
                          </Label>
                          <MultiSelect
                            options={user}
                            onValueChange={(e) =>
                              setBranch({
                                ...branch,
                                user_ids: e,
                              })
                            }
                            value={branch?.user_ids}
                            defaultValue={branch?.user_ids}
                            placeholder="Select Users..."
                            variant="inverted"
                            animation={2}
                          />
                        </div>
                      );
                    case "company_name":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Company name</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("branch", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "status":
                      return (
                        <div className="field flex items-center" key={index}>
                          <Checkbox
                            id={key}
                            checked={value}
                            onClick={() =>
                              setBranch({ ...branch, [key]: !branch.status })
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
                              setBranch({
                                ...branch,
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
                              handleChange("branch", key, e.target.value)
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
                        "branch",
                        "formdata",
                        "put",
                        `/backend/branch/${id}`,
                        branch,
                        "/branch/branches"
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
              onClick={() => navigate("/branch/branches")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default EditBranch;
