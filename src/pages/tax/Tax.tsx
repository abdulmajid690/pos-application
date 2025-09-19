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

const Tax = () => {
  const [taxSetting, setTaxSetting] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { handleEdit, handleDelete } = useFunctions();

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const response = await apiCall("get", "/backend/taxSetting",{}, {}, {'x-access-token': JSON.parse(sessionStorage.getItem('token'))});
        if (response?.code == 200) {
          setLoading(false);
          setTaxSetting(response.data?.rows);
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
            <h2 className="text-primary text-2xl font-semibold">Tax List</h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-primary">
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white">
                <DropdownMenuGroup>
                  <DropdownMenuItem className="hover:bg-black hover:text-white rounded-md">
                    <Link to="/tax/create">Create Tax</Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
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
                    <TableHead>Type</TableHead>
                    
                    <TableHead>Amount</TableHead>
                    <TableHead>Business</TableHead>
                    <TableHead className="text-center">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
  {taxSetting?.length === 0 ? (
    <TableRow>
      <TableCell colSpan={6} className="text-center py-4">
        No tax settings found.
      </TableCell>
    </TableRow>
  ) : (
    taxSetting?.map((tax: any, index: number) => {
      return (
        <TableRow key={index}>
          <TableCell>{index + 1}</TableCell>
          <TableCell>{tax?.tax_title}</TableCell>
          <TableCell>{tax?.type}</TableCell>
          <TableCell>{tax?.tax_amount}</TableCell>
          <TableCell>{tax?.business?.title}</TableCell>

          <div className="btn-container py-2 flex items-center justify-center gap-2">
            <Button
              variant="outline"
              className="rounded-full flex items-center w-[20px] h-[33px]"
              onClick={() =>
                handleEdit(
                  `/backend/taxSetting/${tax?.id}`,
                  `/tax/edit/${tax?.id}`
                )
              }
            >
              <Edit color="green" className="!w-[15px] !h-[15px]" />
            </Button>
            <Button
              variant="outline"
              className="rounded-full flex items-center w-[20px] h-[33px]"
              onClick={() =>
                handleDelete(
                  `/backend/taxSetting?id=[${tax?.id}]`,
                  tax?.id,
                  "tax"
                )
              }
            >
              <Trash color="red" className="!w-[15px] !h-[15px]" />
            </Button>
          </div>
        </TableRow>
      );
    })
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

export default Tax;

