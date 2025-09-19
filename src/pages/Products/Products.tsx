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

const Products = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { handleEdit, handleDelete } = useFunctions();

  const { permissions, isSuper } = useData();

  const productPermission = permissions?.find(
    (role) => role?.name === "product"
  );

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const response = await apiCall(
          "get",
          "/backend/product",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        if (response?.code == 200) {
          setLoading(false);
          setProducts(response.data?.rows);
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
              Product List
            </h2>
            {(productPermission?.permission?.create || isSuper) && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="text-primary">
                    Actions
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="bg-white">
                  <DropdownMenuGroup>
                    <DropdownMenuItem className="hover:bg-black hover:text-white rounded-md">
                      <Link to="/product/create">Create Product</Link>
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
                    <TableHead>Brand</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Image</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-center">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
  {products.length === 0 ? (
    <TableRow>
      <TableCell colSpan={7} className="text-center py-4">
        No products found.
      </TableCell>
    </TableRow>
  ) : (
    products.map((Product: any, index: number) => (
      <TableRow key={index}>
        <TableCell>{index + 1}</TableCell>
        <TableCell>{Product?.title}</TableCell>
        <TableCell>{Product?.brand?.title}</TableCell>
        <TableCell>{Product?.category?.title}</TableCell>
        <TableCell>
          <img
            src={`${imageUrl}/${Product?.file}`}
            alt={Product?.title}
            className="w-[20px] h-[20px]"
            onError={(e: any) => (e.target.src = blockImg)}
          />
        </TableCell>
        <TableCell>
          <span
            className={`p-1 rounded text-white ${
              Product?.status === 1 ? "bg-green-500" : "bg-red-500"
            }`}
          >
            {Product?.status === 1 ? "active" : "inactive"}
          </span>
        </TableCell>
        <TableCell>
          <div className="btn-container py-2 flex items-center justify-center gap-2">
            {(productPermission?.permission?.update || isSuper) && (
              <Button
                variant="outline"
                className="rounded-full flex items-center w-[20px] h-[33px]"
                onClick={() =>
                  handleEdit(
                    `/backend/product/${Product?.id}`,
                    `/product/edit/${Product?.id}`
                  )
                }
              >
                <Edit color="green" className="!w-[15px] !h-[15px]" />
              </Button>
            )}
            {(productPermission?.permission?.delete || isSuper) && (
              <Button
                variant="outline"
                className="rounded-full flex items-center w-[20px] h-[33px]"
                onClick={() =>
                  handleDelete(
                    `/backend/product?id=[${Product?.id}]`,
                    Product?.id,
                    "product"
                  )
                }
              >
                <Trash color="red" className="!w-[15px] !h-[15px]" />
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

export default Products;
