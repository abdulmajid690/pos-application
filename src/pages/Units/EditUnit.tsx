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
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/select";

const EditUnit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [business, setBusiness] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { unit, setUnit, handleChange } = useStateContainer();
  const { handleUpdate } = useFunctions();
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const businessResponse = await apiCall("get", "/backend/business",{}, {}, {'x-access-token': JSON.parse(sessionStorage.getItem('token'))});
        const getUnitById = await apiCall("get", `/backend/unit/${id}`,{}, {}, {'x-access-token': JSON.parse(sessionStorage.getItem('token'))});

        if (getUnitById?.code === 200) {
          setUnit({
            name: getUnitById.data.name,
            short_name: getUnitById.data.short_name,
            operator: getUnitById.data.operator,
            operator_value: getUnitById.data.operator_value,
            business_id: getUnitById.data.business_id,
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
            <h2 className="text-primary text-2xl font-semibold">Edit Unit</h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-primary">
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white">
                <DropdownMenuGroup>
                  <DropdownMenuItem className="hover:bg-black hover:text-white rounded-md">
                    <Link to="/unit/units">All Units</Link>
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
                {/* Name Input */}
                <div className="field">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={unit.name}
                    onChange={(e) =>
                      handleChange("unit", "name", e.target.value)
                    }
                  />
                </div>

                {/* Short Name Input */}
                <div className="field">
                  <Label htmlFor="short_name">Short Name</Label>
                  <Input
                    id="short_name"
                    value={unit.short_name}
                    onChange={(e) =>
                      handleChange("unit", "short_name", e.target.value)
                    }
                  />
                </div>

                {/* Operator Input */}
                <div className="field">
                  <Label htmlFor="operator">Operator</Label>
                  <Input
                    id="operator"
                    value={unit.operator}
                    onChange={(e) =>
                      handleChange("unit", "operator", e.target.value)
                    }
                  />
                </div>

                {/* Operator Value Input */}
                <div className="field">
                  <Label htmlFor="operator_value">Operator Value</Label>
                  <Input
                    id="operator_value"
                    value={unit.operator_value}
                    onChange={(e) =>
                      handleChange("unit", "operator_value", e.target.value)
                    }
                  />
                </div>

                {/* Business ID Select */}
                <div className="field">
                  <Label htmlFor="business_id">Business</Label>
                  <Select
                    value={unit.business_id}
                    onValueChange={(e) =>
                      handleChange("unit", "business_id", e)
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
              </div>
            )}
          </div>
          <CardFooter className="flex justify-end">
            <Button
              variant="outline"
            //   className="text-white bg-primary mr-3"
            //   onClick={() =>
            //     handleUpdate(
            //       "unit",
            //       "body",
            //       "put",
            //       `/backend/unit/${id}`,
            //       unit,
            //       "/unit/units"
            //     )
            //   }
            // >
            //   Update
            className="text-white bg-primary mr-3 flex items-center gap-2 w-[100px]"
  disabled={isUpdating}
  onClick={async () => {
    setIsUpdating(true);
    await handleUpdate(
            "unit",
            "body",
            "put",
            `/backend/unit/${id}`,
            unit,
            "/unit/units"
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
              onClick={() => navigate("/unit/units")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default EditUnit;