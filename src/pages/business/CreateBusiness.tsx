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
import { DatePicker } from "@/components/datepicker";

const CreateBusiness = () => {
  const { business, setBusiness, handleChange } = useStateContainer();
  const { handleCreate } = useFunctions();
  const navigate = useNavigate();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [isloading, setIsLoading] = useState(false);
  return (
    <Layout>
      <div className="container">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-borderColor">
            <h2 className="text-primary text-2xl font-semibold">
              Create Business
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
                    <Link to="/business/businesses">All Businesses</Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardHeader>
          <div className="p-4">
            {
              <div className="input-fields grid grid-cols-3 gap-3">
                {Object.entries(business)?.map(([key, value], index) => {
                  switch (key) {
                    case "start_date":
                      return (
                        <div className="field flex flex-col" key={index}>
                          <Label htmlFor="" className="mb-[10px]">
                            Start Date
                          </Label>
                          <DatePicker
                            mode="single"
                            date={business.start_date}
                            setDate={(selectedDate) => {
                              handleChange(
                                "business",
                                "start_date",
                                selectedDate
                              );
                            }}
                            className="rounded-md border"
                          />
                        </div>
                      );
                    case "default_profit_percentage":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Default Profit Percentage</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("business", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "time_zone":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Time Zone</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("business", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "web_url":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Web Url</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("business", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "financial_year_start_month":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Financial Year Start Month</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("business", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "stock_accounting_method":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Stock Accounting Method</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("business", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "date_format":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Date Format</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("business", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "time_format":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Time Format</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("business", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "ntn_regsitration_name":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Ntn Regsitration Name</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("business", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "ntn_number":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Ntn Number</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("business", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "sku_prefix":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Sku Prefix</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("business", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "default_sale_discount":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Default Sale Discount</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("business", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "enable_reward_point":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Enable Reward Point</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("business", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "amount_reward_point":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Amount Reward Point</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("business", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "unit_reward_point":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Unit Reward Point</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("business", key, e.target.value)
                            }
                          />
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
                              setBusiness({
                                ...business,
                                [key]: !business.status,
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
                              setBusiness({
                                ...business,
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
                              handleChange("business", key, e.target.value)
                            }
                          />
                        </div>
                      );
                  }
                })}
              </div>
            }
          </div>
          <CardFooter className="flex justify-end">
            <Button
              variant="outline"
              className="text-white bg-primary mr-3 flex items-center justify-center w-[80px]"
              disabled={isloading}
              onClick={async () => {
                setIsLoading(true);
                await handleCreate(
                  "business",
                  "formdata",
                  "post",
                  "/backend/business",
                  business,
                  "/business/businesses"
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
              onClick={() => navigate("/business/businesses")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default CreateBusiness;
