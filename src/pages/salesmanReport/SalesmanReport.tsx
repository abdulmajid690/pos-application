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
import moment from "moment";

const SalesmanReport = () => {
  const [branches, setBranches] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [salesmen, setSalesmen] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [selectedSalesman, setSelectedSalesman] = useState("");
  const [selectedUser, setSelectedUser] = useState("");

  // Set initial dates to today
  const today = new Date();
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);

  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [reportLoading, setReportLoading] = useState(false);
  const [error, setError] = useState("");
  const [commission, setCommission] = useState(0);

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
          setBranches(branchResponse.data?.rows);
        }

        // Fetch customers
        const customerResponse = await apiCall(
          "get",
          "/backend/customer",
          {},
          {},
          {
            "x-access-token": JSON.parse(sessionStorage.getItem("token")),
          }
        );
        if (customerResponse?.code === 200) {
          setCustomers(customerResponse.data?.rows);
        }

        // Fetch salesmen
        const salesmanResponse = await apiCall(
          "get",
          "/backend/salesman",
          {},
          {},
          {
            "x-access-token": JSON.parse(sessionStorage.getItem("token")),
          }
        );
        if (salesmanResponse?.code === 200) {
          setSalesmen(salesmanResponse.data?.rows);
        }

        // Fetch users
        const userResponse = await apiCall(
          "get",
          "/backend/user",
          {},
          {},
          {
            "x-access-token": JSON.parse(sessionStorage.getItem("token")),
          }
        );
        if (userResponse?.code === 200) {
          setUsers(userResponse.data?.rows);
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

    return `${day}-${month}-${year}`;
  };

  const fetchReportData = async () => {
    setReportLoading(true);
    try {
      const response = await apiCall(
        "GET",
        "/backend/order/orderReports",
        {},
        {
          from_date: formatDateForAPI(fromDate),
          to_date: formatDateForAPI(toDate),
          salesman_id: selectedSalesman,
          branch_id: selectedBranch,
          user_id: selectedUser,
          customer_id: selectedCustomer,
        },
        { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
      );

      if (response.code === 200) {
        let totalAmountArray = [];
        let filteredWithOutDiscountedOrder = response.data.rows?.filter(
          (row: any) => {
            if (row?.discount_amount === "") {
              totalAmountArray.push(
                parseFloat(row?.total_amount) -
                parseFloat(row?.tax_amount != "null" ? row?.tax_amount : 0)
              );
              return row;
            }
          }
        );
        let totalActualAmount =
          totalAmountArray.reduce((prev: any, next: any) => prev + next, 0) /
          100;

        let getCommision =
          totalActualAmount * response.data.rows[0]?.salesman?.commission;
        setCommission(getCommision);
        setReportData(response.data.rows);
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
            <h2 className="text-2xl font-semibold text-primary">
              Salesman Report
            </h2>
          </CardHeader>

          <div className="p-4 grid grid-cols-4  gap-4 items-end ">
            {/* <div className="w-32">
              <Label>Branch</Label>
              <Select value={selectedBranch} onValueChange={setSelectedBranch}>
                <SelectTrigger>
                  <SelectValue placeholder="Select branch" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup >
             
                    {branches.map((branch) => (
                      <SelectItem key={branch.id} value={branch.id} className="bg-white w-full">
                        {branch.title}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="w-40">
              <Label>Customer</Label>
              <Select value={selectedCustomer} onValueChange={setSelectedCustomer}>
                <SelectTrigger>
                  <SelectValue placeholder="Select customer" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {customers.map((customer) => (
                      <SelectItem key={customer.id} value={customer.id} className="bg-white">
                        {customer.first_name} {customer.last_name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div> */}

            <div>
              <Label className="mb-2">Salesman</Label>
              <Select
                value={selectedSalesman}
                onValueChange={setSelectedSalesman}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select salesman" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {salesmen.map((salesman) => (
                      <SelectItem
                        key={salesman.id}
                        value={salesman.id}
                        className="bg-white hover:bg-black hover:text-white cursor-pointer rounded-md"
                      >
                        {salesman.first_name} {salesman.last_name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {/* <div className="w-36">
              <Label>User</Label>
              <Select value={selectedUser } onValueChange={setSelectedUser }>
                <SelectTrigger>
                  <SelectValue placeholder="Select user" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id} className="bg-white w-full">
                    {user.first_name} {user.last_name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div> */}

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
              <>
                <table className="w-full border-none text-sm text-left">
                  <thead className="border-none">
                    <tr>
                      <th className="border-b border-gray-300 px-4 py-2">#</th>
                      <th className="border-b border-gray-300 px-4 py-2">
                        Reference No
                      </th>
                      <th className="border-b border-gray-300 px-4 py-2">
                        Order Date
                      </th>
                      <th className="border-b border-gray-300 text-center px-4 py-2">
                        Order Status
                      </th>

                      <th className="border-b border-gray-300 text-center px-4 py-2">
                        Tax Amount
                      </th>
                      <th className="border-b border-gray-300 text-center px-4 py-2">
                        Discount Amount
                      </th>
                      <th className="border-b border-gray-300 text-center px-4 py-2">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData?.map((row, index) => {
                      const discountAmount = row?.discount_type == 'percentage' ?
                        (parseFloat(row?.order_amount) * parseFloat(row?.discount_amount)) / 100 :
                        parseFloat(row?.discount_amount || 0);

                      const formattedDate = row?.order_date
                        ? new Date(row?.order_date)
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

                      return (
                        <tr key={row?.id}>
                          <td className="border-b border-gray-300 px-4 py-2">
                            {index + 1}
                          </td>
                          <td className="border-b border-gray-300 px-4 py-2">
                            {row?.reference_no || "TBC"}
                          </td>
                          <td className="border-b border-gray-300 px-4 py-2">
                            {row?.order_date}
                          </td>
                          <td className="border-b border-gray-300 text-center px-4 py-2">
                            {row?.order_status}
                          </td>
                          <td className="border-b border-gray-300 px-4 py-2 text-center">
                            {row?.tax_amount != "null"
                              ? parseFloat(row?.tax_amount)?.toFixed(2)
                              : "--"}
                          </td>
                          <td className="border-b border-gray-300 px-4 py-2 text-center">
                            {discountAmount.toFixed(2) || "--"}
                          </td>

                          <td className="border-b border-gray-300 px-4 py-2 text-center">
                            {row?.total_amount}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
                <div className="flex justify-end">
                  <div className="flex flex-col gap-y-2">
                    <div className="font-semibold flex items-center gap-x-2 justify-between">
                      <h3 className="text-sm text-right font-bold">
                        Total Amount:
                      </h3>
                      <h3 className="text-sm">
                        {reportData
                          .reduce(
                            (sum, row) =>
                              sum + parseFloat(row?.total_amount || 0),
                            0
                          )
                          .toFixed(2)}
                      </h3>
                    </div>
                    <div className="font-semibold flex items-center gap-x-2 justify-between">
                      <h3 className="text-sm text-right font-bold">
                        Total Discount Amount:
                      </h3>
                      <h3 className="text-sm">
                        -
                        {reportData
                          .reduce(
                            (sum, row) => {
                              const discountAmount = row?.discount_type === 'percentage'
                                ? (parseFloat(row?.order_amount) * parseFloat(row?.discount_amount)) / 100
                                : parseFloat(row?.discount_amount || 0);
                              return sum + discountAmount;
                            },
                            0
                          )
                          .toFixed(2)}
                      </h3>
                    </div>
                    <div className="font-semibold flex items-center gap-x-2 justify-between">
                      <h3 className="text-sm text-right font-bold">
                        Total Tax Amount:
                      </h3>
                      <h3 className="text-sm">
                        {reportData
                          .reduce(
                            (sum, row) =>
                              sum +
                              parseFloat(
                                row?.tax_amount != "null"
                                  ? row?.tax_amount
                                  : 0 || 0
                              ),
                            0
                          )
                          .toFixed(2)}
                      </h3>
                    </div>
                    <div className="font-semibold flex items-center gap-x-2 justify-between">
                      <h3 className="text-sm text-right font-bold">
                        Commission:
                      </h3>
                      <h3 className="text-sm">{commission}</h3>
                    </div>

                    <div className="font-semibold flex items-center gap-x-2 justify-between">
                      <h3 className="text-sm text-right font-bold">
                        Actual Amount:
                      </h3>
                      <h3 className="text-sm">
                        {reportData
                          .reduce(
                            (sum, row) => {
                              
                              return sum + parseFloat(row?.total_amount || 0) -  parseFloat(row?.tax_amount || 0);
                            },
                            0
                          )
                          .toFixed(2)}
                      </h3>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default SalesmanReport;
