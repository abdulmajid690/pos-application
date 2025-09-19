import React, { useEffect, useState } from "react";
import Layout from "@/layout/layout";
import { Card, CardHeader } from "@/components/card";
import { Label } from "@/components/label";
import { Button } from "@/components/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/select";
import { RotatingLines } from "react-loader-spinner";
import apiCall from "@/config/apiCall";
import { DatePicker } from "@/components/datepicker";
import { set } from "date-fns";
import { useData } from "@/context/dataContext";

const ProfitLossReport = () => {
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [totalProfit, setTotalProfit] = useState(0);
  const [totalDiscount, setTotalDiscount] = useState(0);
  const [totalTax, setTotalTax] = useState(0);

  // Set initial dates to today
  const today = new Date();
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);

  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [error, setError] = useState("");
  const { branch } = useData();

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);

        // Fetch branches
        const branchResponse = await apiCall(
          "get",
          "/backend/branch",
          {},
          {},
          {
            "x-access-token": JSON.parse(sessionStorage.getItem("token")),
          }
        );
        if (branchResponse?.code === 200) {
          if (branch) {
            setBranches(
              branchResponse.data?.rows?.filter(
                (row: any) => row?.id == branch?.id
              )
            );
          } else {
            setBranches(branchResponse.data?.rows);
          }
        }

        setLoading(false);
      } catch (error) {
        setLoading(false);
        setError(error.message);
      }
    })();
  }, []);

  const formatDateForAPI = (date) => {
    const localDate = new Date(date);
    const year = localDate.getFullYear();
    const month = String(localDate.getMonth() + 1).padStart(2, "0");
    const day = String(localDate.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
  };

  const fetchReportData = async () => {
    setReportLoading(true);
    try {
      const response = await apiCall(
        "GET",
        "/backend/order/profit_loss_report",
        {},
        {
          from_date: formatDateForAPI(fromDate),
          to_date: formatDateForAPI(toDate),
          branch_id: selectedBranch,
        },
        { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
      );
      if (response.code === 200) {
        let net_cost_array = [];
        let sale_price_array = [];
        let discount_array = [];
        let tax_array = [];
        setReportData(response.data);
        response.data?.forEach((item) => {
          let getTotalAmount =
            JSON.parse(item?.tax_amount) - JSON.parse(item?.total_amount);

          let discountAmount = 0; // Initialize discountAmount to 0
          if (item?.discount_type === "percentage" && item?.discount_amount) {
            discountAmount = (getTotalAmount / 100) * JSON.parse(item?.discount_amount);
          } else if (item?.discount_amount) {
            discountAmount = parseFloat(item?.discount_amount);
          }

          discount_array.push(discountAmount);
          net_cost_array.push(
            item?.orderDetails?.reduce(
              (prev, next) => prev + parseFloat(next?.cost_price),
              0
            )
          );
          sale_price_array.push(
            item?.orderDetails?.reduce(
              (prev, next) => prev + parseFloat(next?.sale_price),
              0
            )
          );
          tax_array.push(parseFloat(item?.tax_amount));
        });

        let totalProfit =
          sale_price_array.reduce((acc, curr) => acc + curr, 0) -
          net_cost_array.reduce((acc, curr) => acc + curr, 0);
        let totalDiscountAmount = discount_array.reduce(
          (acc, curr) => acc + curr,
          0
        );
        let totalTaxAmount = tax_array.reduce((acc, curr) => acc + curr, 0);

        setTotalProfit(totalProfit.toFixed(2));
        setTotalDiscount(totalDiscountAmount.toFixed(2)); // Ensure total discount is formatted
        setTotalTax(totalTaxAmount);
      } else {
        console.error("Unexpected response structure:", response);
      }
    } catch (error) {
      console.error("Failed to fetch report data", error);
    } finally {
      setReportLoading(false);
    }
  };


  const handleSearch = () => {
    fetchReportData();
  };

  return (
    <Layout>
      <div className="container">
        <Card>
          <CardHeader className="border-b border-borderColor p-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold text-primary">
                Profit And Loss Report
              </h2>
            </div>
          </CardHeader>

          <div className="p-4 grid grid-cols-6  gap-4 items-end ">
            <div className="w-50">
              <Label>Branch</Label>
              <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                <SelectTrigger>
                  <SelectValue placeholder="Select branch" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {branches.map((branch) => (
                      <SelectItem
                        key={branch.id}
                        value={branch.id}
                        className="bg-white w-full rounded-md hover:bg-black hover:text-white cursor-pointer"
                      >
                        {branch.title}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full flex flex-col">
              <Label className="mb-2">From Date</Label>
              <DatePicker width="128px" date={fromDate} setDate={setFromDate} />
            </div>

            <div className="w-full flex flex-col">
              <Label className="mb-2">To Date</Label>
              <DatePicker width="128px" date={toDate} setDate={setToDate} />
            </div>

            <div className="">
              <Button className="bg-primary text-white" onClick={handleSearch}>
                Search
              </Button>
            </div>
          </div>

          <div className="p-4">
            {reportLoading ? (
              <div className="flex justify-center items-center">
                <RotatingLines
                  strokeColor="grey"
                  strokeWidth="5"
                  animationDuration="0.75"
                  width="50"
                  visible={true}
                />
              </div>
            ) : reportData?.length === 0 ? (
              <div className="text-center text-gray-500 mt-10">
                No reports found
              </div>
            ) : (
              <table className="w-full border-none text-sm text-left">
                <thead className="border-none">
                  <tr>
                    <th className="border-b border-gray-300 px-4 py-2">#</th>
                    <th className="border-b border-gray-300 px-4 py-2">
                      Reference No
                    </th>
                    <th className="border-b border-gray-300 px-4 py-2">
                      Quantity
                    </th>
                    <th className="border-b border-gray-300 px-4 py-2">
                      Order Date
                    </th>
                    <th className="border-b border-gray-300 px-4 py-2">
                      Total Cost Price
                    </th>
                    <th className="border-b border-gray-300 px-4 py-2">
                      Total Sale Price
                    </th>
                    <th className="border-b border-gray-300 px-4 py-2">
                      Tax Amount
                    </th>
                    <th className="border-b border-gray-300 px-4 py-2">
                      Discount Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {reportData?.map((row, index) => {
                    const formattedDate = row?.payment_date
                      ? new Date(row?.payment_date)
                        .toLocaleString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                          hour12: false,
                        })
                        .replace(",", "")
                      : "--";
                    let getTotalAmount =
                      JSON.parse(row?.tax_amount) - JSON.parse(row?.total_amount);

                    let discountAmount =
                      row?.discount_type == "percentage"
                        ? (getTotalAmount / 100) *
                        JSON.parse(row?.discount_amount)
                        : row?.discount_amount;

                    return (
                      <tr key={row?.id}>
                        <td className="border-b border-gray-300 px-4 py-2">
                          {index + 1}
                        </td>
                        <td className="border-b border-gray-300 px-4 py-2">
                          {row?.reference_no || "TBC"}
                        </td>
                        <td className="border-b border-gray-300 px-4 py-2">
                          {row?.orderDetails?.reduce(
                            (prev, next) => prev + parseFloat(next?.quantity),
                            0
                          ) || "--"}
                        </td>
                        <td className="border-b border-gray-300 px-4 py-2">
                          {row?.order_date}
                        </td>
                        <td className="border-b border-gray-300 px-4 py-2">
                          {row?.orderDetails?.reduce(
                            (prev, next) => prev + parseFloat(next?.cost_price),
                            0
                          ) || "--"}
                        </td>
                        <td className="border-b border-gray-300 px-4 py-2">
                          {row?.orderDetails?.reduce(
                            (prev, next) => prev + parseFloat(next?.sale_price),
                            0
                          ) || "--"}
                        </td>
                        <td className="border-b border-gray-300 px-4 py-2">
                          {row?.tax_amount !== "null" ? parseFloat(row?.tax_amount).toFixed(2) : "--"}
                        </td>
                        <td className="border-b border-gray-300 px-4 py-2">
                          {discountAmount ? parseFloat(discountAmount).toFixed(2) : "--"}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            {reportData?.length > 0 && (
              <div className="w-full flex items-end flex-col">
                <div className="flex items-center my-2">
                  <h3 className="text-[15px] font-medium mr-2">Total Amount:</h3>
                  <h4 className="text-[14px] font-bold">
                    {reportData
                      ?.reduce(
                        (sum: any, row: any) =>
                          sum + JSON.parse(row?.total_amount),
                        0
                      )
                      .toFixed(2)}
                  </h4>
                </div>
                <div className="flex items-center my-2">
                  <h3 className="text-[15px] font-medium mr-2">Total Profit:</h3>
                  <h4 className="text-[14px] font-bold">{totalProfit}</h4>
                </div>{" "}
                <div className="flex items-center">
                  <h3 className="text-[15px] font-medium mr-2">Total Tax:</h3>
                  <h4 className="text-[14px] font-bold">{totalTax > 0 ? totalTax : "--"}</h4>
                </div>
                <div className="flex items-center my-2">
                  <h3 className="text-[15px] font-medium mr-2">
                    Total Discount:
                  </h3>
                  <h4 className="text-[14px] font-bold">{totalDiscount}</h4>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default ProfitLossReport;
