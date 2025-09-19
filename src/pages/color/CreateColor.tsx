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
import { Link, Navigate, useNavigate } from "react-router-dom";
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

const CreateColor = () => {
  const [business, setBusiness] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { colors, setColors, handleChange } = useStateContainer();
  const { handleCreate } = useFunctions();
  const navigate = useNavigate();
  const [isloading, setIsLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const response = await apiCall("get", "/backend/business",{}, {}, {'x-access-token': JSON.parse(sessionStorage.getItem('token'))});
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
            <h2 className="text-primary text-2xl font-semibold">
              Create Color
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
                    <Link to="/color/colors">All Colors</Link>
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
                {Object.entries(colors)?.map(([key, value], index) => {
                  switch (key) {
                    case "business_id":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Business</Label>
                          <Select
                            value={colors.business_id}
                            onValueChange={(e) =>
                              handleChange("colors", "business_id", e)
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

                    case "short_name":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Short Name</Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("colors", key, e.target.value)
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
                              handleChange("colors", key, e.target.value)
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
                      "colors",
                      "body",
                      "post",
                      "/backend/color",
                      colors,
                      "/color/colors"
                    )
              setIsLoading(false);
            }}
          >
            {isloading ? (
            <ColorRing
            visible={true}
            wrapperStyle={{
              width:"30px",
              height:"30px"
            }}
            ariaLabel="loading"
            colors={["#ffffff", "#ffffff", "#ffffff", "#ffffff", "#ffffff"]}
          />
          
            ) : (
              "Create"
            )}
            </Button>
            <Button variant="outline" className="text-white bg-red-500"
            onClick={()=> navigate("/color/colors")}>
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default CreateColor;
