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

const EditColor = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [business, setBusiness] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { colors, setColors, handleChange } = useStateContainer();
  const { handleUpdate } = useFunctions();
  const [isUpdating, setIsUpdating] = useState(false);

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
        const getColorById = await apiCall(
          "get",
          `/backend/color/${id}`,
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );

        if (getColorById?.code === 200) {
          setColors({
            title: getColorById.data.title,
            business_id: getColorById.data.business_id,
            short_name: getColorById.data.short_name,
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
              Update Color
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
                {/* Title Field */}
                <div className="field">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={colors.title}
                    onChange={(e) =>
                      handleChange("colors", "title", e.target.value)
                    }
                  />
                </div>

                {/* Business ID Select */}
                <div className="field">
                  <Label htmlFor="business_id">Business</Label>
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

                {/* Short Name Field */}
                <div className="field">
                  <Label htmlFor="short_name">Short Name</Label>
                  <Input
                    id="short_name"
                    value={colors.short_name}
                    onChange={(e) =>
                      handleChange("colors", "short_name", e.target.value)
                    }
                  />
                </div>

                {/* Add other fields as necessary */}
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
            "colors",
            "body",
            "put",
            `/backend/color/${id}`,
            colors,
            "/color/colors"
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
              onClick={() => navigate("/color/colors")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default EditColor;
