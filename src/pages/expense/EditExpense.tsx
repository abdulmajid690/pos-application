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
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/select";
import moment from "moment";
import { DatePicker } from "@/components/datepicker";

const EditExpense = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [expenseCategory, setExpenseCategory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { expense, setExpense, handleChange } = useStateContainer();
  const { handleUpdate } = useFunctions();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [isUpdating, setIsUpdating] = useState(false);


  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const expenseCategoryResponse = await apiCall(
          "get",
          "/backend/expensecategory",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const getExpenseById = await apiCall(
          "get",
          `/backend/expense/${id}`,
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );

        if (getExpenseById?.code === 200) {
          setExpense({
            expense_description: getExpenseById.data.expense_description,
            expense_date: moment(getExpenseById.data.expense_date, "DD-MM-YYYY"),
            expense_category_id: JSON.parse(
              getExpenseById.data.expense_category_id
            ),
            charges: getExpenseById.data.charges,
            file: null,
          });
        }

        if (expenseCategoryResponse?.code === 200) {
          setExpenseCategory(expenseCategoryResponse.data?.rows);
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
            <h2 className="text-primary text-2xl font-semibold">
              Edit Expense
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
                {/* Name Input */}
                <div className="field">
                  <Label htmlFor="expense_description">
                    Expense Description
                  </Label>
                  <Input
                    id="expense_description"
                    value={expense.expense_description}
                    onChange={(e) =>
                      handleChange(
                        "expense",
                        "expense_description",
                        e.target.value
                      )
                    }
                  />
                </div>

                <div className="field flex flex-col mt-[7px]">
                  <Label htmlFor="expense_date" className="mb-1">Expense Date</Label>
                  <DatePicker
                    mode="single"
                    date={expense.expense_date}
                    setDate={(selectedDate) => {
                      handleChange("expense", "expense_date", selectedDate);
                    }}
                    
                    
                    className="rounded-md border"
                  />
                </div>
                <div className="field">
                  <Label htmlFor="expense_category_id">
                    Expense Category
                  </Label>
                  <Select
                    value={expense.expense_category_id}
                    onValueChange={(e) =>
                      handleChange("expense", "expense_category_id", e)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a expense category" />
                    </SelectTrigger>
                    <SelectContent className="bg-white">
                      <SelectGroup>
                        {expenseCategory?.map((item: any, index: number) => (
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
                <div className="field">
                  <Label htmlFor="charges">Charges</Label>
                  <Input
                    id="charges"
                    value={expense.charges}
                    onChange={(e) =>
                      handleChange("expense", "charges", e.target.value)
                    }
                  />
                </div>
                <div className="field">
                  <Label htmlFor="file">File</Label>
                  <Input
                    type="file"
                    onChange={(e) =>
                      setExpense({
                        ...expense,
                        file: {
                          imageFile: e.target.files[0],
                          name: e.target.value,
                        },
                      })
                    }
                  />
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
                      "expense",
                      "formdata",
                      "put",
                      `/backend/expense/${id}`,
                      expense,
                      "/expense/expenses"
                    )
              setIsUpdating(false);
            }}
          >
            {isUpdating ? (
              <ColorRing
                visible={true}
                colors={[
                  "#ffffff",
                  "#ffffff",
                  "#ffffff",
                  "#ffffff",
                  "#ffffff",
                ]}
                wrapperStyle={{
                  width: "30px",
                  height: "30px",
                }}
              />
            ) : (
              "Update"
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

export default EditExpense;
