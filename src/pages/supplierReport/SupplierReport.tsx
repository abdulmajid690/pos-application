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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from "@/components/dialog";
import { RotatingLines } from "react-loader-spinner";
import apiCall from "@/config/apiCall";
import { DatePicker } from "@/components/datepicker";
import { Link } from "react-router-dom";
import { useData } from "@/context/dataContext";

const SupplierReport = () => {
  const [branches, setBranches] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [salesmen, setSalesmen] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [selectedSupplier, setSelectedSupplier] = useState("");
  const [selectedSalesman, setSelectedSalesman] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [singlePurchase, setSinglePurchase] = useState({});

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

        // Fetch suppliers
        const supplierResponse = await apiCall(
          "get",
          "/backend/supplier",
          {},
          {},
          {
            "x-access-token": JSON.parse(sessionStorage.getItem("token")),
          }
        );
        if (supplierResponse?.code === 200) {
          setSuppliers(supplierResponse.data?.rows);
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
        `/backend/productPurchase/payment_list?branch_id=${selectedBranch}&supplier_id=${selectedSupplier}&from_date=${formatDateForAPI(
          fromDate
        )}&to_date=${formatDateForAPI(toDate)}`,
        {},
        {},
        { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
      );

      if (response.code === 200) {
        setReportData(response.data.rows?.sort((a, b) => a?.id - b?.id)?.map((detail) => {
          let paidAmount = detail?.supplier?.purchasePayments?.reduce(
            (prev, next) => prev + parseFloat(next?.amount || 0),
            0
          );

          let totalActualAmount = detail?.productPurchases?.reduce(
            (prev, next) => prev + (parseFloat(next?.cost_price) * parseFloat(next?.quantity)),
            0);
          let remainAmount = paidAmount ? totalActualAmount - paidAmount : 0;

          return {
            ...detail, remainAmount: remainAmount.toFixed(2) || 0,
          }
        }) || []);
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

  const handleSelectPurchase = (index) => {
    const singleData = reportData[index];
    setSinglePurchase(singleData);
    setShowModal(true);
  }

  return (
    <Layout>
      <div className="container">
        <Card>
          <CardHeader className="border-b border-borderColor p-4">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-semibold text-primary">
                Supplier Report
              </h2>

              <Button variant="outline" className="text-primary">
                <Link to="/supplier/make-payment"> Make Payment</Link>
              </Button>
            </div>
          </CardHeader>

          <div className="p-4 grid grid-cols-5 gap-4 items-end ">
            <div className="w-full">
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
                        className="bg-white hover:bg-black hover:text-white cursor-pointer rounded-md"
                      >
                        {branch.title}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="w-full">
              <Label>Supplier</Label>
              <Select
                value={selectedSupplier}
                onValueChange={setSelectedSupplier}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select supplier" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {suppliers.map((supplier) => (
                      <SelectItem
                        key={supplier.id}
                        value={supplier.id}
                        className="bg-white hover:bg-black hover:text-white cursor-pointer rounded-md"
                      >
                        {supplier?.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            {/* <div >
              <Label className="mb-2">Salesman</Label>
              <Select value={selectedSalesman} onValueChange={setSelectedSalesman}>
                <SelectTrigger>
                  <SelectValue placeholder="Select salesman" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {salesmen.map((salesman) => (
                      <SelectItem key={salesman.id} value={salesman.id} className="bg-white">
                   {salesman.first_name} {salesman.last_name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div> */}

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

            {/* <div className="w-full flex flex-col">
              <Label className="mb-2">From Date</Label>
              <DatePicker width="128px" date={fromDate} setDate={setFromDate} />
            </div>

            <div className="w-full flex flex-col">
              <Label className="mb-2">To Date</Label>
              <DatePicker width="128px" date={toDate} setDate={setToDate} />
            </div> */}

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
                    <th
                      colSpan={1}
                      className="border-b border-gray-300 px-4 py-2"
                    >
                      #
                    </th>
                    <th
                      colSpan={2}
                      className="border-b border-gray-300 px-4 py-2"
                    >
                      Reference No
                    </th>
                    <th
                      colSpan={2}
                      className="border-b border-gray-300 px-4 py-2"
                    >
                      Purchase Date
                    </th>
                    <th
                      colSpan={2}
                      className="border-b border-gray-300 px-4 py-2"
                    >
                      Total amount
                    </th>
                    {/* <th className="border-b border-gray-300 px-4 py-2">
                    Discount Amount
                  </th>
                  <th className="border-b border-gray-300 px-4 py-2">
                    Tax Amount
                  </th> */}
                    <th
                      colSpan={4}
                      className="border-b border-gray-300 px-4 py-2"
                    >
                      Remain amount
                    </th><th className="border-b border-gray-300 px-4 py-2">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {reportData?.map((row, index) => {
                    return (
                      <tr key={row?.id}>
                        <td className="border-b border-gray-300 px-4 py-2">
                          {index + 1}
                        </td>
                        <td
                          colSpan={2}
                          className="border-b border-gray-300 px-4 py-2"
                        >
                          {row?.reference_no || "TBC"}
                        </td>
                        <td
                          colSpan={2}
                          className="border-b border-gray-300 px-4 py-2"
                        >
                          {row?.purchase_date}
                        </td>
                        <td
                          colSpan={2}
                          className="border-b border-gray-300 px-4 py-2"
                        >
                          {row?.productPurchases?.reduce((prev, next) => prev + (parseFloat(next?.cost_price) * parseFloat(next?.quantity)), 0).toFixed(2) || "--"}
                        </td>
                        <td
                          colSpan={4}
                          className="border-b border-gray-300 px-4 py-2"
                        >
                          {row?.remainAmount || "0.00"}
                        </td>
                        <td className="border-b border-gray-300 py-2">
                          <Button className={row?.supplier?.purchasePayments ? "bg-primary text-white text-[10px] px-2 py-2 h-6": "bg-primary text-white text-[10px] px-2 py-2 h-6 pointer-events-none opacity-30"} onClick={() => handleSelectPurchase(index)}>
                            more detail
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            <Dialog open={showModal} onOpenChange={setShowModal}>
              <DialogContent className="sm:max-w-4xl">
                <DialogHeader>
                  <DialogTitle>Supplier Payment history</DialogTitle>
                </DialogHeader>

                {singlePurchase?.supplier?.purchasePayments?.length > 0 && (
                  <div className="overflow-x-auto mt-4">
                    <table className="min-w-full text-sm text-left border">
                      <thead className="bg-gray-100 text-gray-700">
                        <tr>
                          <th className="px-4 py-2 border">Reference</th>
                          <th className="px-4 py-2 border">Payment date</th>
                          <th className="px-4 py-2 border">Payment status</th>
                          <th className="px-4 py-2 border">Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {singlePurchase?.supplier?.purchasePayments?.map((item, index) => {
                          return (
                            <tr key={item.id} className="border-t">
                              <td className="px-4 py-2 border">{item?.reference_no}</td>
                              <td className="px-4 py-2 border">{item?.payment_date}</td>
                              <td className="px-4 py-2 border">{item?.payment_status}</td>
                              <td className="px-4 py-2 border">{item?.amount}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                <DialogFooter>
                  <DialogClose asChild>
                    <Button variant="outline" onClick={() => {
                    }}>Close</Button>
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </Card>
      </div>
    </Layout>
  );
};

export default SupplierReport;
