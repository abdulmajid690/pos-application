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
import useStateContainer from "@/hooks/useStateContainer";
import useFunctions from "@/hooks/useFunction";
import useValidation from "@/hooks/useValidation";
import { Input } from "@/components/input";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/select";
import { ColorRing } from "react-loader-spinner";

const CreateDiscount = () => {
  const { discount, setDiscount, handleChange } = useStateContainer();
  const { handleCreate } = useFunctions();
  const navigate = useNavigate();
  const [isloading, setIsLoading] = useState(false);

  return (
    <Layout>
      <div className="container">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-borderColor">
            <h2 className="text-primary text-2xl font-semibold">
              Create Discount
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
                    <Link to="/discount/discounts">All Discounts</Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardHeader>
          <div className="p-4">
            {
              <div className="input-fields grid grid-cols-3 gap-3">
                {Object.entries(discount)?.map(([key, value], index) => {
                  switch (key) {
                    case "type":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Type</Label>
                          <Select
                            value={discount.type}
                            onValueChange={(e) =>
                              handleChange("discount", "type", e)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select a type" />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                              <SelectGroup>
                                <SelectItem
                                  value="Fixed"
                                  className="cursor-pointer hover:text-white hover:bg-black rounded-md"
                                >
                                  Fixed
                                </SelectItem>
                                <SelectItem
                                  value="Percentage"
                                  className="cursor-pointer hover:text-white hover:bg-black rounded-md"
                                >
                                  Percentage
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
                              handleChange("discount", key, e.target.value)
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
                  "discount",
                  "body",
                  "post",
                  "/backend/discount",
                  discount,
                  "/discount/discounts"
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
              onClick={() => navigate("/discount/discounts")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default CreateDiscount;
