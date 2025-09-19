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

const EditVariation = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [business, setBusiness] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { variant, setVariant, handleChange } = useStateContainer();
  const { handleUpdate } = useFunctions();
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const businessResponse = await apiCall("get", "/backend/business",{}, {}, {'x-access-token': JSON.parse(sessionStorage.getItem('token'))});
        const getVariantById = await apiCall("get", `/backend/variant/${id}`,{}, {}, {'x-access-token': JSON.parse(sessionStorage.getItem('token'))});

        if (getVariantById?.code === 200) {
          setVariant({
            title: getVariantById.data.title,
            short_name: getVariantById.data.short_name,
            business_id: getVariantById.data.business_id,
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
            <h2 className="text-primary text-2xl font-semibold">Edit Variant</h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-primary">
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white">
                <DropdownMenuGroup>
                  <DropdownMenuItem className="hover:bg-black hover:text-white rounded-md">
                    <Link to="/variation/variations">All Variants</Link>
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
                {/* Title Input */}
                <div className="field">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    value={variant.title}
                    onChange={(e) =>
                      handleChange("variant", "title", e.target.value)
                    }
                  />
                </div>

                {/* Short Name Input */}
                <div className="field">
                  <Label htmlFor="short_name">Short Name</Label>
                  <Input
                    id="short_name"
                    value={variant.short_name}
                    onChange={(e) =>
                      handleChange("variant", "short_name", e.target.value)
                    }
                  />
                </div>

                {/* Business ID Select */}
                <div className="field">
                  <Label htmlFor="business_id">Business</Label>
                  <Select
                    value={variant.business_id}
                    onValueChange={(e) =>
                      handleChange("variant", "business_id", e)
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
            className="text-white bg-primary mr-3 flex items-center gap-2 w-[100px]"
              disabled={isUpdating}
              onClick={async () => {
                setIsUpdating(true);
                await handleUpdate(
                        "variant",
                        "body",
                        "put",
                        `/backend/variant/${id}`,
                        variant,
                        "/variation/variations"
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
              onClick={() => navigate("/variation/variations")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default EditVariation;