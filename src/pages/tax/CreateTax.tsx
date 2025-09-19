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

const CreateTax = () => {
  const [business, setBusiness] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { taxSetting, setTaxSetting, handleChange } = useStateContainer();
  const { handleCreate } = useFunctions();
  const navigate = useNavigate();

  const [isloading, setIsLoading] = useState(false);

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
        if (response?.code == 200) {
          setLoading(false);
          setBusiness(response.data?.rows);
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
            <h2 className="text-primary text-2xl font-semibold">Create Tax</h2>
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
                {Object.entries(taxSetting)?.map(([key, value], index) => {
                  switch (key) {
                    case "business_id":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Business</Label>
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
                                {business?.map((item: any, index: number) => (
                                  <SelectItem
                                    key={index}
                                    value={item.id}
                                    className="bg-white hover:bg-black hover:text-white cursor-pointer rounded-md"
                                  >
                                    {item.title}
                                  </SelectItem>
                                ))}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </div>
                      );

                    case "tax_title":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Tax Title</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("taxSetting", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "tax_amount":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Tax Amount</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("taxSetting", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "is_default":
                      return (
                        <div
                          className="field flex items-center col-span-3"
                          key={index}
                        >
                          <Checkbox
                            id={key}
                            checked={value}
                            onClick={() =>
                              setTaxSetting({
                                ...taxSetting,
                                [key]: !taxSetting.is_default,
                              })
                            }
                          />
                          <Label htmlFor={key} className="capitalize ml-2">
                            Default
                          </Label>
                        </div>
                      );
                    case "type":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Tax Type</Label>
                          <Select
                            value={taxSetting.type}
                            onValueChange={(e) =>
                              handleChange("taxSetting", "type", e)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select a type" />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                              <SelectGroup>
                                <SelectItem
                                  value="inclusive"
                                  className="bg-white hover:bg-black hover:text-white cursor-pointer rounded-md"
                                >
                                  Inclusive
                                </SelectItem>
                                <SelectItem
                                  value="exclusive"
                                  className="bg-white hover:bg-black hover:text-white cursor-pointer rounded-md"
                                >
                                  Exclusive
                                </SelectItem>
                              </SelectGroup>
                            </SelectContent>
                          </Select>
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
                              handleChange("taxSetting", key, e.target.value)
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
                  "taxSetting",
                  "body",
                  "post",
                  "/backend/taxSetting",
                  taxSetting,
                  "/tax/taxes"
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

export default CreateTax;
