import Layout from "@/layout/layout";
import { useEffect, useMemo, useState } from "react";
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
import { Link, useNavigate } from "react-router-dom";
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
import { DatePicker } from "@/components/datepicker";
import moment from "moment";

const MakePayment = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { payment, setPayment, handleChange } = useStateContainer();
  const { handleCreate } = useFunctions();
  const navigate = useNavigate();
  const [branches, setBranches] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [purchase, setPurchase] = useState([]);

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

        // Set default branch_id from session storage
        const user = JSON.parse(sessionStorage.getItem("user"));
        if (user && user.branch && user.branch.length > 0) {
          setPayment((prev) => ({ ...prev, branch_id: user.branch[0].id }));
        }

        setLoading(false);
      } catch (error) {
        setLoading(false);
        setError(error.message);
      }
    })();
  }, []);

  useMemo(() => {
    if (payment?.supplier_id) {
      const singleSupplier = suppliers?.find(
        (sup) => sup?.id === payment?.supplier_id
      );

      if (singleSupplier?.product_purchases?.length > 0) {
        setPurchase(singleSupplier?.product_purchases);
      }
    }
  }, [payment?.supplier_id]);

  const formatDateToUK = (date) => {
    const options = { day: "2-digit", month: "2-digit", year: "numeric" };
    return new Date(date).toLocaleDateString("en-GB", options);
  };

  return (
    <Layout>
      <div className="container">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between p-4 border-b border-borderColor">
            <h2 className="text-primary text-2xl font-semibold">
              Make Payment
            </h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-primary">
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white">
                <DropdownMenuGroup>
                  <DropdownMenuItem>
                    <Link to="/payments">All Payments</Link>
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
              <div className="input-fields grid grid-cols-2 gap-3">
                <div className="field">
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    type="text"
                    value={payment.amount}
                    onChange={(e) =>
                      handleChange("payment", "amount", e.target.value)
                    }
                  />
                </div>
                <div className="field">
                  <Label htmlFor="payment_status">Payment Status</Label>
                  <Select
                    value={payment.payment_status}
                    onValueChange={(e) =>
                      handleChange("payment", "payment_status", e)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select payment status" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectGroup>
                        <SelectItem
                          className="bg-white hover:bg-black hover:text-white cursor-pointer rounded-md"
                          value="card"
                        >
                          Card
                        </SelectItem>
                        <SelectItem
                          className="bg-white hover:bg-black hover:text-white cursor-pointer rounded-md"
                          value="cash"
                        >
                          Cash
                        </SelectItem>
                        <SelectItem
                          className="bg-white hover:bg-black hover:text-white cursor-pointer rounded-md"
                          value="credit"
                        >
                          Credit
                        </SelectItem>
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                <div className="field flex flex-col">
                  <Label className="mb-3" htmlFor="payment_date">
                    Payment Date
                  </Label>
                  <DatePicker
                    width="full"
                    date={payment.payment_date}
                    setDate={(selectedDate) => {
                      handleChange("payment", "payment_date", selectedDate);
                    }}
                  />
                </div>
                <div className="field">
                  <Label htmlFor="transaction_id">Transaction ID</Label>
                  <Input
                    value={payment.transaction_id}
                    onChange={(e) =>
                      handleChange("payment", "transaction_id", e.target.value)
                    }
                  />
                </div>
                <div className="field">
                  <Label htmlFor="additional_notes">Additional Notes</Label>
                  <Input
                    value={payment.additional_notes}
                    onChange={(e) =>
                      handleChange(
                        "payment",
                        "additional_notes",
                        e.target.value
                      )
                    }
                  />
                </div>
                <div className="field">
                  <Label htmlFor="branch_id">Branch</Label>
                  <Select
                    value={payment.branch_id}
                    onValueChange={(e) =>
                      handleChange("payment", "branch_id", e)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a branch" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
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
                <div className="field">
                  <Label htmlFor="supplier_id">Supplier</Label>
                  <Select
                    value={payment.supplier_id}
                    onValueChange={(e) =>
                      handleChange("payment", "supplier_id", e)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a supplier" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectGroup>
                        {suppliers.map((supplier) => (
                          <SelectItem
                            key={supplier.id}
                            value={supplier.id}
                            className="bg-white hover:bg-black hover:text-white cursor-pointer rounded-md"
                          >
                            {supplier.name}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </div>
                {purchase?.length > 0 && (
                  <div className="field">
                    <Label htmlFor="supplier_id">Purchase</Label>
                    <Select
                      value={payment.purchase_id}
                      onValueChange={(e) =>
                        handleChange("payment", "purchase_id", e)
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a purchase" />
                      </SelectTrigger>
                      <SelectContent className="bg-white">
                        <SelectGroup>
                          {purchase.map((detail) => (
                            <SelectItem
                              key={detail.id}
                              value={detail.id}
                              className="bg-white hover:bg-black hover:text-white cursor-pointer rounded-md"
                            >
                              {detail.reference_no}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="field">
                  <Label htmlFor="file">File</Label>
                  <Input
                    type="file"
                    onChange={(e) =>
                      handleChange("payment", "file", e.target.files[0])
                    }
                  />
                </div>
              </div>
            )}
          </div>
          <CardFooter className="flex justify-end">
            <Button
              variant="outline"
              className="text-white bg-primary mr-3"
              onClick={() => {
                const formattedPayment = {
                  ...payment,
                  payment_date: moment(payment.payment_date).format(
                    "DD-MM-YYYY"
                  ),
                };
                handleCreate(
                  "payment",
                  "formdata",
                  "post",
                  "/backend/productPurchase/payment",
                  formattedPayment,
                  "/supplier/report"
                );
              }}
            >
              Make Payment
            </Button>
            <Button
              variant="outline"
              className="text-white bg-red-500"
              onClick={() => navigate("/supplier/report")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default MakePayment;
