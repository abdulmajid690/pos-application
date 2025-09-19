import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import Layout from "@/layout/layout";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/chart";
import { Card, CardHeader } from "@/components/card";
import { Label } from "@/components/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/table";
import { useEffect, useState } from "react";
import apiCall from "@/config/apiCall";
import toast from "react-hot-toast";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/select";
import { DatePicker } from "@/components/datepicker";
import { Button } from "@/components/button";
import { format } from "date-fns";
import { useData } from "@/context/dataContext";

export default function Dashboard() {
  const user = JSON.parse(sessionStorage.getItem("user") || "{}");
  const token = JSON.parse(sessionStorage.getItem("token") || '""');
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [salesmenData, setSalesmenData] = useState<any[]>([]);
  const [loadingRecentOrders, setLoadingRecentOrders] = useState(true);
  const [loadingSalesmen, setLoadingSalesmen] = useState(false);
  const { branch, permissions, isSuper } = useData();

  const branchPermission = permissions?.find(
    (role) => role?.name === "branch"
  );

  const [filters, setFilters] = useState({
    branch_id: branch?.id || "",
    from_date: new Date(),
    to_date: new Date(),
  });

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
          fetchRecentOrders();
          fetchSalesmen();
          if (branch) {

            setBranches(
              response.data?.rows?.filter((row: any) => row?.id == branch?.id)
            );
          } else {
            setBranches(response.data?.rows);
          }
        }
      } catch (error: any) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const fetchRecentOrders = async () => {
    try {
      setLoadingRecentOrders(true);
      const response = await apiCall(
        "get",
        `/backend/order/recent_orders?user_id=${user?.id}`,
        {},
        {},
        {
          "x-access-token": JSON.parse(sessionStorage.getItem("token") || '""'),
        }
      );

      if (response.code === 200) {
        setRecentOrders(response?.data || []);
      } else {
        toast.error(response.message || "Failed to get orders.");
      }
    } catch (error) {
      toast.error("Error fetching recent orders.");
      console.error(error);
    } finally {
      setLoadingRecentOrders(false);
    }
  };

  const fetchSalesmen = async () => {
    const { branch_id, from_date, to_date } = filters;

    const formatDate = (date: Date) => format(date, "yyyy-MM-dd");

    try {
      if (branch_id) {
        setLoadingSalesmen(true);
        const response = await apiCall(
          "get",
          `/backend/order/get_top_saleman?from_date=${formatDate(
            from_date
          )}&to_date=${formatDate(to_date)}&branch_id=${branch_id}`,
          {},
          {},
          {
            "x-access-token": JSON.parse(
              sessionStorage.getItem("token") || '""'
            ),
          }
        );

        if (response.code === 200) {
          setSalesmenData(response?.data || []);
        } else {
          toast.error(response.message || "Failed to get salesmen.");
        }
      }
    } catch (error) {
      toast.error("Error fetching salesmen.");
      console.error(error);
    } finally {
      setLoadingSalesmen(false);
    }
  };

  return (

    <Layout>

      {/* <h3 className="text-[20px] font-semibold">Search Salesmen</h3> */}
      {
        branchPermission?.status || isSuper ? (<>
          <div className="flex items-end w-full gap-10">
            <div className="d-flex flex-col flex-1">
              <Label htmlFor="date" className="mb-1">
                Branch
              </Label>
              <Select
                onValueChange={(value) =>
                  setFilters({ ...filters, branch_id: value })
                }
                value={filters.branch_id}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select Branch" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {branches.map((branchItem: any) => (
                      <SelectItem
                        key={branchItem?.id}
                        value={branchItem?.id}
                        className="bg-white w-full rounded-md hover:bg-black hover:text-white cursor-pointer"
                      >
                        {branchItem?.title}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col flex-1">
              <Label htmlFor="date" className="mb-1">
                From Date
              </Label>

              <DatePicker
                mode="single"
                date={filters.from_date}
                setDate={(date) => setFilters({ ...filters, from_date: date })}
                className="rounded-md border"
              />
            </div>
            <div className="flex flex-col flex-1">
              <Label htmlFor="date" className="mb-1">
                To Date
              </Label>
              <DatePicker
                mode="single"
                date={filters.to_date}
                setDate={(date) => setFilters({ ...filters, to_date: date })}
                className="rounded-md border"
              />
            </div>
            <Button
              variant="outline"
              className="text-white bg-primary mr-3 flex-1"
              onClick={fetchSalesmen}
              disabled={loadingSalesmen}
            >
              {loadingSalesmen ? "Loading..." : "Search"}
            </Button>
          </div>

          <div className="grid sm:grid-cols-12 gap-4 pt-4">
            <div className="sm:col-span-8">
              <Card>
                <CardHeader>
                  <Label className="text-center">RECENT ORDERS</Label>
                </CardHeader>
                <div className="px-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead className="text-right">Sub Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loadingRecentOrders ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-4">
                            Loading...
                          </TableCell>
                        </TableRow>
                      ) : recentOrders.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center py-4">
                            No record found
                          </TableCell>
                        </TableRow>
                      ) : (
                        recentOrders.map((order, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">
                              {index + 1}
                            </TableCell>
                            <TableCell className="font-medium">
                              {order?.orderDetails[0]?.product?.title || "TBC"}
                            </TableCell>
                            <TableCell>{order?.total_amount}</TableCell>
                            <TableCell className="text-right">
                              {order?.total_amount}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            </div>
            <div className="sm:col-span-4">
              <Card>
                <CardHeader>
                  <Label className="text-center">TOP SALES / SALESMAN</Label>
                </CardHeader>
                <div className="px-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>#</TableHead>
                        <TableHead>Name</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead className="text-right">Sub Total</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {loadingSalesmen ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-4">
                            Loading...
                          </TableCell>
                        </TableRow>
                      ) : salesmenData.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center py-4">
                            No record found
                          </TableCell>
                        </TableRow>
                      ) : (
                        salesmenData.map((data, index) => (
                          <TableRow key={index}>
                            <TableCell className="font-medium">
                              {index + 1}
                            </TableCell>
                            <TableCell className="font-medium">
                              {data.salesman?.first_name} {data.salesman?.last_name}
                            </TableCell>
                            <TableCell>{data?.total_amount}</TableCell>
                            <TableCell className="text-right">
                              {data?.total_amount}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </Card>
            </div>
          </div></>) : (
          <div className="text-center">
            <h1 className="text-2xl font-bold h-[400px] flex justify-center items-center">Welcome to POS</h1>
          </div>
        )
      }
    </Layout>
  );
}
