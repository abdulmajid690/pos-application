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
import { DatePicker } from "@/components/datepicker";

import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/select";

const CreateCashDrawer = () => {
  const [branch, setBranch] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { cashDrawer, setCashDrawer, handleChange } = useStateContainer();
  const { handleCreate } = useFunctions();
  const navigate = useNavigate();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [isloading, setIsLoading] = useState(false);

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
              Create CashDrawers
            </h2>
            {/* <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-primary">
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white">
                <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <Link to="/cashdrawer/cashdrawers">All CashDrawers</Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu> */}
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
                {Object.entries(cashDrawer)?.map(([key, value], index) => {
                  switch (key) {
                    case "branch_id":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Branch</Label>
                          <Select
                            value={cashDrawer.branch_id}
                            onValueChange={(e) =>
                              handleChange("cashDrawer", "branch_id", e)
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

                    case "date":
                      return (
                        <div className="field flex flex-col mt-2" key={index}>
                          <Label htmlFor="date" className="mb-1">
                            Date
                          </Label>
                          <DatePicker
                            mode="single"
                            date={cashDrawer.date}
                            setDate={(selectedDate) => {
                              handleChange("cashDrawer", "date", selectedDate);
                            }}
                            className="rounded-md border"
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
                              handleChange("cashDrawer", key, e.target.value)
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
                      "cashDrawer",
                      "body",
                      "post",
                      "/backend/cashDrawer",
                      cashDrawer,
                      "/cashdrawer/cashdrawers"
                    )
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
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default CreateCashDrawer;
