import Layout from "@/layout/layout";
import { useEffect, useState } from "react";
import { Card, CardHeader } from "@/components/card";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
} from "@/components/dropdown-menu";
import { Button } from "@/components/button";
import {
  Table,
  TableBody,
  // TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/table";
import { Link } from "react-router-dom";
import { Edit, Trash } from "lucide-react";
import apiCall from "@/config/apiCall";
import imageUrl from "@/config/imageUrl";
import blockImg from "@/assets/block.png";
import { ColorRing } from "react-loader-spinner";
import useFunctions from "@/hooks/useFunction";
import { useData } from "@/context/dataContext";

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { handleEdit, handleDelete } = useFunctions();
  const { permissions, isSuper } = useData();

  const categoryPermission = permissions?.find(
    (role) => role?.name === "category"
  );

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const response = await apiCall(
          "get",
          "/backend/category",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        if (response?.code == 200) {
          setLoading(false);
          setCategories(response.data?.rows);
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
              Category List
            </h2>
            {(categoryPermission?.permission?.create || isSuper) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="text-primary">
                    Actions
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-white">
                  <DropdownMenuGroup>
                    <DropdownMenuItem className="hover:bg-black hover:text-white rounded-md">
                      <Link to="/category/create">Create Category</Link>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
            )}
          </CardHeader>
          <div className="p-4">
            {loading ? (
              error ? (
                <div></div>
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
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Business</TableHead>
                    <TableHead>Image</TableHead>
                    <TableHead>Featured</TableHead>
                    <TableHead className="text-center">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-4">
                        No categories found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    categories.map((Category: any, index: number) => (
                      <TableRow key={index}>
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>{Category?.title}</TableCell>
                        <TableCell>{Category?.business?.title}</TableCell>
                        <TableCell>
                          <img
                            src={`${imageUrl}/${Category?.file}`}
                            alt={Category?.title}
                            className="w-[20px] h-[20px]"
                            onError={(e: any) => (e.target.src = blockImg)}
                          />
                        </TableCell>
                        <TableCell>
                          <span
                            className={`p-1 rounded text-white ${
                              Category?.featured == 1
                                ? "bg-green-500"
                                : "bg-red-500"
                            }`}
                          >
                            {Category?.featured == 1 ? "active" : "inactive"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="btn-container py-2 flex items-center justify-center gap-2">
                            {(categoryPermission?.permission?.update ||
                              isSuper) && (
                              <Button
                                variant="outline"
                                className="rounded-full flex items-center w-[20px] h-[33px]"
                                onClick={() =>
                                  handleEdit(
                                    `/backend/category/${Category?.id}`,
                                    `/category/edit/${Category?.id}`
                                  )
                                }
                              >
                                <Edit
                                  color="green"
                                  className="!w-[15px] !h-[15px]"
                                />
                              </Button>
                            )}
                            {(categoryPermission?.permission?.delete ||
                              isSuper) && (
                              <Button
                                variant="outline"
                                className="rounded-full flex items-center w-[20px] h-[33px]"
                                onClick={() =>
                                  handleDelete(
                                    `/backend/category?id=[${Category?.id}]`,
                                    Category?.id,
                                    "Category"
                                  )
                                }
                              >
                                <Trash
                                  color="red"
                                  className="!w-[15px] !h-[15px]"
                                />
                              </Button>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            )}
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default Categories;
