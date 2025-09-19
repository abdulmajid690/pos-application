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

const EditCategory = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [business, setBusiness] = useState([]);
  const [parentCategory, setParentCategory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { category, setCategory, handleChange } = useStateContainer();
  const { handleUpdate } = useFunctions();
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const businessResponse = await apiCall("get", "/backend/business",{}, {}, {'x-access-token': JSON.parse(sessionStorage.getItem('token'))});
        const parentCategoryResponse = await apiCall("get", "/backend/category",{}, {}, {'x-access-token': JSON.parse(sessionStorage.getItem('token'))});
        const getCategoryById = await apiCall("get", `/backend/category/${id}`,{}, {}, {'x-access-token': JSON.parse(sessionStorage.getItem('token'))});

        if (getCategoryById?.code === 200) {
          setCategory({
            title: getCategoryById.data.title,
            featured: getCategoryById.data.featured === 1, 
            business_id: getCategoryById.data.business_id,
            parent_id: getCategoryById.data.parent_id,
            file: null, 
          });
        }

        if (businessResponse?.code === 200) {
          setBusiness(businessResponse.data?.rows);
        }

        if (parentCategoryResponse?.code === 200) {
          setParentCategory(parentCategoryResponse.data?.rows);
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
            <h2 className="text-primary text-2xl font-semibold">Edit Category</h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-primary">
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white">
                <DropdownMenuGroup>
                  <DropdownMenuItem className="hover:bg-black hover:text-white rounded-md">
                    <Link to="/category/categories">All Categories</Link>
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
                    value={category.title}
                    onChange={(e) =>
                      handleChange("category", "title", e.target.value)
                    }
                  />
                </div>

                {/* Business ID Select */}
                <div className="field">
                  <Label htmlFor="business_id">Business</Label>
                  <Select
                    value={category.business_id}
                    onValueChange={(e) =>
                      handleChange("category", "business_id", e)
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

                {/* Parent Category Select */}
                <div className="field">
                  <Label htmlFor="parent_id">Category</Label>
                  <Select
                  
                    value={category.parent_id}
                    onValueChange={(e) =>
                      handleChange("category", "parent_id", e)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectGroup>
                        {parentCategory?.map((item: any, index: number) => (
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

                {/* File Input */}
                <div className="field">
                  <Label htmlFor="file" className="capitalize">
                    File
                  </Label>
                  <Input
                    type="file"
                    onChange={(e) =>
                      setCategory({
                        ...category,
                        file: {
                          imageFile: e.target.files[0],
                          name: e.target.value,
                        },
                      })
                    }
                  />
                </div>
                 {/* Featured Checkbox */}
                 <div className="field flex items-center col-span-3">
                  <Checkbox
                    id="featured"
                    checked={category.featured}
                    onClick={() =>
                      setCategory({
                        ...category,
                        featured: !category.featured,
                      })
                    }
                  />
                  <Label htmlFor="featured" className="capitalize ml-2">
                    Featured
                  </Label>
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
                        "category",
                        "formdata",
                        "put",
                        `/backend/category/${id}`,
                        category,
                        "/category/categories"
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
              onClick={() => navigate("/category/categories")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default EditCategory;