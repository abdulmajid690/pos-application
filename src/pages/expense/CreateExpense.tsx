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
import { Link, useNavigate } from "react-router-dom";
import apiCall from "@/config/apiCall";
import { ColorRing } from "react-loader-spinner";
import useStateContainer from "@/hooks/useStateContainer";
import useFunctions from "@/hooks/useFunction";
import useValidation from "@/hooks/useValidation";
import { Input } from "@/components/input";
import { Checkbox } from "@/components/checkbox";
import moment from "moment";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/select";
import { DatePicker } from "@/components/datepicker";

const CreateExpense = () => {
  const [expenseCategory, setExpenseCategory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { expense, setExpense, handleChange } = useStateContainer();
  const { handleCreate } = useFunctions();
  const navigate = useNavigate();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [isloading, setIsLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const response = await apiCall(
          "get",
          "/backend/expensecategory",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        if (response?.code == 200) {
          setLoading(false);
          setExpenseCategory(response.data?.rows);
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
              Create Expense
            </h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-primary">
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white">
                <DropdownMenuGroup>
                  <DropdownMenuItem className="hover:bg-black hover:text-white rounded-md">
                    <Link to="/expense/expenses">All Expenses</Link>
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
                {Object.entries(expense)?.map(([key, value], index) => {
                  switch (key) {
                    case "expense_category_id":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="">Expense Category</Label>
                          <Select
                            value={expense.expense_category_id}
                            onValueChange={(e) =>
                              handleChange("expense", "expense_category_id", e)
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select expense category" />
                            </SelectTrigger>
                            <SelectContent className="bg-white">
                              <SelectGroup>
                                {expenseCategory?.map(
                                  (item: any, index: number) => (
                                    <SelectItem
                                      key={index}
                                      value={item.id}
                                      className="hover:bg-secondary hover:text-white cursor-pointer rounded-md"
                                    >
                                      {item.title}
                                    </SelectItem>
                                  )
                                )}
                              </SelectGroup>
                            </SelectContent>
                          </Select>
                        </div>
                      );
                    case "expense_date":
                      return (
                        <div
                          className="field flex flex-col mt-[7px]"
                          key={index}
                        >
                          <Label htmlFor="expense_date" className="mb-1">Expense Date</Label>
                          <DatePicker
                            mode="single"
                            date={expense.expense_date}
                            setDate={(selectedDate) => {
                              handleChange(
                                "expense",
                                "expense_date",
                                selectedDate
                              );
                            }}
                            className="rounded-md border"
                          />
                        </div>
                      );

                    case "expense_description":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="expense_description">
                            Expense Description
                          </Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("expense", key, e.target.value)
                            }
                          />
                        </div>
                      );
                    case "file":
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="" className="capitalize">
                            {key}
                          </Label>
                          <Input
                            type="file"
                            value={value?.name}
                            onChange={(e) => {
                              setExpense({
                                ...expense,
                                file: {
                                  imageFile: e.target.files[0],
                                  name: e.target.value,
                                },
                              });
                            }}
                          />
                        </div>
                      );
                    default:
                      return (
                        <div className="field" key={index}>
                          <Label htmlFor="" className="capitalize">
                            {key}
                          </Label>
                          <Input
                            value={value}
                            onChange={(e) =>
                              handleChange("expense", key, e.target.value)
                            }
                          />
                        </div>
                      );
                  }
                })}
              </div>
            )}
          </div>
          <CardFooter className="flex justify-end">
            <Button
              variant="outline"
             className="text-white bg-primary mr-3 flex items-center justify-center w-[80px]"
                          disabled={isloading}
                          onClick={async () => {
                            setIsLoading(true);
                            await handleCreate(
                                    "expense",
                                    "formdata",
                                    "post",
                                    "/backend/expense",
                                    expense,
                                    "/expense/expenses"
                                  )
                            setIsLoading(false);
                          }}
                        >
                          {isloading ? (
                            <ColorRing
                              visible={true}
                              wrapperStyle={{
                                width: "30px",
                                height: "30px",
                              }}
                              ariaLabel="loading"
                              colors={[
                                "#ffffff",
                                "#ffffff",
                                "#ffffff",
                                "#ffffff",
                                "#ffffff",
                              ]}
                            />
                          ) : (
                            "Create"
                          )}
            </Button>
            <Button
              variant="outline"
              className="text-white bg-red-500"
              onClick={() => navigate("/expense/expenses")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default CreateExpense;
