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
import { Checkbox } from "@/components/checkbox";

const EditDiscount = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { discount, setDiscount, handleChange } = useStateContainer();
  const { handleUpdate } = useFunctions();
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const response = await apiCall("get", `/backend/discount/${id}`,{}, {}, {'x-access-token': JSON.parse(sessionStorage.getItem('token'))});
        if (response?.code === 200) {
          setDiscount({
            name: response.data.name || "",
            type: response.data.type || "",
            amount: response.data.amount || "",
          });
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
            <h2 className="text-primary text-2xl font-semibold">Edit Discount</h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-primary">Actions</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white">
                <DropdownMenuGroup>
                  <DropdownMenuItem className="hover:bg-black hover:text-white rounded-md">
                    <Link to="/discount/discounts">All Discounts</Link>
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
                    colors={["#0F172A", "#0F172A", "#0F172A", "#0F172A", "#0F172A"]}
                  />
                </div>
              )
            ) : (
              <div className="input-fields grid grid-cols-3 gap-3">
                {/* Name Field */}
                <div className="field">
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={discount.name}
                    onChange={(e) => handleChange("discount", "name", e.target.value)}
                  />
                </div>

                {/* Type Field */}
                <div className="field">
                  <Label htmlFor="type">Type</Label>
                  <Input
                    id="type"
                    value={discount.type}
                    onChange={(e) => handleChange("discount", "type", e.target.value)}
                  />
                </div>

                {/* Amount Field */}
                <div className="field">
                  <Label htmlFor="amount">Amount</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={discount.amount}
                    onChange={(e) => handleChange("discount", "amount", e.target.value)}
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
                            await  handleUpdate(
                                    "discount",
                                    "formdata",
                                    "put",
                                    `/backend/discount/${id}`,
                                    discount,
                                    "/discount/discounts"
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
              onClick={() => navigate("/discount/discounts")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default EditDiscount;