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
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/select";

const CreateRoles = () => {
  const [loading, setLoading] = useState(false);
  const { role, setRole, handleChange } = useStateContainer();
  const [error, setError] = useState("");
  const { handleCreate } = useFunctions();
  const [branch, setBranch] = useState([]);
  const navigate = useNavigate();
  const [isloading, setIsLoading] = useState(false);

  let types = ["branch_administrator", "branch_teller", "branch_reporter"];

  const handleCheckAll = (index) => {
    const newPermissions = [...role.permissions];
    const current = newPermissions[index];

    const allChecked =
      Object.values(current.permission).every(Boolean) && current.status === true;

    const updatedPermission = Object.fromEntries(
      Object.entries(current.permission).map(([key, _]) => [key, !allChecked])
    );

    newPermissions[index] = {
      ...current,
      status: !allChecked, // Also toggle main status
      permission: updatedPermission,
    };

    setRole({ ...role, permissions: newPermissions });
  };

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
          setLoading(false);
          setBranch(response.data?.rows);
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
            <h2 className="text-primary text-2xl font-semibold">Create Role</h2>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="text-primary">
                  Actions
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white">
                <DropdownMenuGroup>
                  <DropdownMenuItem className="hover:bg-secondary hover:text-white rounded">
                    <Link to="/role/roles">All Roles</Link>
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardHeader>
          <div className="p-4">
            <div className="input-fields grid grid-cols-3 gap-3">
              <div className="field">
                <Label htmlFor="">Name</Label>
                <Input
                  value={role.name}
                  onChange={(e) => setRole({ ...role, name: e.target.value })}
                />
              </div>
              <div className="field">
                <Label htmlFor="">Display Name</Label>
                <Input
                  value={role.display_name}
                  onChange={(e) =>
                    setRole({ ...role, display_name: e.target.value })
                  }
                />
              </div>
              <div className="field">
                <Label htmlFor="">Type</Label>
                <Select
                  value={role.type}
                  onValueChange={(e) => setRole({ ...role, type: e })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a type" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectGroup>
                      {types?.map((type: string, index: number) => (
                        <SelectItem
                          key={index}
                          value={type}
                          className="hover:bg-secondary hover:text-white cursor-pointer rounded-md"
                        >
                          {type}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </div>

              <div className="field">
                <Label htmlFor="">Branch</Label>
                <Select
                  value={role.branch_id}
                  onValueChange={(e) => setRole({ ...role, branch_id: e })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a branch" />
                  </SelectTrigger>
                  <SelectContent className="bg-white">
                    <SelectGroup>
                      {branch?.map((item: any, index: number) => (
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

              <div className="container col-span-3">
                <Card>
                  {role?.permissions.map((item, index) => {
                    const uniqueId = `permission-${index}`;
                    switch (item.name) {
                      case 'Reports':
                        return (
                          <div
                            key={index}
                            className="mb-2 flex border-b border-gray-300"
                          >
                            <h3 className="font-semibold text-[20px] border-r border-gray-300 flex-1 p-2 capitalize">
                              {item.name}
                            </h3>
                            <div className="flex gap-4 flex-col flex-1 p-2">
                              {/* Check All */}
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-checkall`}
                                  checked={Object.values(item.permission).every(Boolean) && item.status}
                                  onClick={() => handleCheckAll(index)}
                                />
                                <Label htmlFor={`${uniqueId}-checkall`}>Check All</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}_products_report`}
                                  checked={item?.permission?.products_report}
                                  onClick={() =>
                                    handleChange("role", "products_report", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}_products_report`}>products_report</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}_orders_report`}
                                  checked={item?.permission?.orders_report}
                                  onClick={() =>
                                    handleChange("role", "orders_report", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}_orders_report`}>orders_report</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}_returns_report`}
                                  checked={item?.permission?.returns_report}
                                  onClick={() =>
                                    handleChange("role", "returns_report", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}_returns_report`}>returns_report</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}_profit_loss_report`}
                                  checked={item?.permission?.profit_loss_report}
                                  onClick={() =>
                                    handleChange("role", "profit_loss_report", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}_profit_loss_report`}>profit_loss_report</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}_salesman_report`}
                                  checked={item?.permission?.salesman_report}
                                  onClick={() =>
                                    handleChange("role", "salesman_report", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}_salesman_report`}>salesman_report</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}_supplier_report`}
                                  checked={item?.permission?.supplier_report}
                                  onClick={() =>
                                    handleChange("role", "supplier_report", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}_supplier_report`}>supplier_report</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-status`}
                                  checked={item?.status}
                                  onClick={() =>
                                    handleChange("role", "status", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}-status`}>Status</Label>
                              </div>
                            </div>
                          </div>
                        );
                      case 'POS':
                        return (
                          <div
                            key={index}
                            className="mb-2 flex border-b border-gray-300"
                          >
                            <h3 className="font-semibold text-[20px] border-r border-gray-300 flex-1 p-2 capitalize">
                              {item.name}
                            </h3>
                            <div className="flex gap-4 flex-col flex-1 p-2">
                              {/* Check All */}
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-checkall`}
                                  checked={Object.values(item.permission).every(Boolean) && item.status}
                                  onClick={() => handleCheckAll(index)}
                                />
                                <Label htmlFor={`${uniqueId}-checkall`}>Check All</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-read`}
                                  checked={item?.permission?.read}
                                  onClick={() =>
                                    handleChange("role", "read", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}-read`}>read</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-status`}
                                  checked={item?.status}
                                  onClick={() =>
                                    handleChange("role", "status", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}-status`}>Status</Label>
                              </div>
                            </div>
                          </div>
                        );
                      case 'productPurchase':
                        return (
                          <div
                            key={index}
                            className="mb-2 flex border-b border-gray-300"
                          >
                            <h3 className="font-semibold text-[20px] border-r border-gray-300 flex-1 p-2 capitalize">
                              {item.name}
                            </h3>
                            <div className="flex gap-4 flex-col flex-1 p-2">
                              {/* Check All */}
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-checkall`}
                                  checked={Object.values(item.permission).every(Boolean) && item.status}
                                  onClick={() => handleCheckAll(index)}
                                />
                                <Label htmlFor={`${uniqueId}-checkall`}>Check All</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-create`}
                                  checked={item?.permission?.create}
                                  onClick={() =>
                                    handleChange("role", "create", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}-create`}>create</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-read`}
                                  checked={item?.permission?.read}
                                  onClick={() =>
                                    handleChange("role", "read", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}-read`}>read</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-update`}
                                  checked={item?.permission?.update}
                                  onClick={() =>
                                    handleChange("role", "update", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}-update`}>update</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-delete`}
                                  checked={item?.permission?.delete}
                                  onClick={() =>
                                    handleChange("role", "delete", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}-delete`}>delete</Label>
                              </div>
                              {/* <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-restock_purchase`}
                                  checked={item?.permission?.restock_purchase}
                                  onClick={() =>
                                    handleChange("role", "restock_purchase", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}-restock_purchase`}>restock_purchase</Label>
                              </div> */}
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-purchase_barcode`}
                                  checked={item?.permission?.purchase_barcode}
                                  onClick={() =>
                                    handleChange("role", "purchase_barcode", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}-purchase_barcode`}>purchase_barcode</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-status`}
                                  checked={item?.status}
                                  onClick={() =>
                                    handleChange("role", "status", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}-status`}>Status</Label>
                              </div>
                            </div>
                          </div>
                        );
                      default:
                        return (
                          <div
                            key={index}
                            className="mb-2 flex border-b border-gray-300"
                          >
                            <h3 className="font-semibold text-[20px] border-r border-gray-300 flex-1 p-2 capitalize">
                              {item.name}
                            </h3>
                            <div className="flex gap-4 flex-col flex-1 p-2">
                              {/* Check All */}
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-checkall`}
                                  checked={Object.values(item.permission).every(Boolean) && item.status}
                                  onClick={() => handleCheckAll(index)}
                                />
                                <Label htmlFor={`${uniqueId}-checkall`}>Check All</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-create`}
                                  checked={item?.permission?.create}
                                  onClick={() =>
                                    handleChange("role", "create", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}-create`}>create</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-read`}
                                  checked={item?.permission?.read}
                                  onClick={() =>
                                    handleChange("role", "read", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}-read`}>read</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-update`}
                                  checked={item?.permission?.update}
                                  onClick={() =>
                                    handleChange("role", "update", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}-update`}>update</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-delete`}
                                  checked={item?.permission?.delete}
                                  onClick={() =>
                                    handleChange("role", "delete", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}-delete`}>delete</Label>
                              </div>
                              <div className="flex items-center gap-1">
                                <Checkbox
                                  id={`${uniqueId}-status`}
                                  checked={item?.status}
                                  onClick={() =>
                                    handleChange("role", "status", index)
                                  }
                                />
                                <Label htmlFor={`${uniqueId}-status`}>Status</Label>
                              </div>
                            </div>
                          </div>
                        );
                        break;
                    }
                  })}
                </Card>
              </div>
            </div>
          </div>
          <CardFooter className="flex justify-end">
            <Button
              variant="outline"
              className="text-white bg-primary mr-3 flex items-center justify-center w-[80px]"
              disabled={isloading}
              onClick={async () => {
                setIsLoading(true);
                await handleCreate(
                  "role",
                  "body",
                  "post",
                  "/backend/role",
                  {
                    ...role,
                    permissions: JSON.stringify(role.permissions),
                    branch_id: role.branch_id
                      ? role.branch_id
                      : JSON.parse(sessionStorage.getItem("user"))?.branch?.id,
                  },
                  "/role/roles"
                );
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
              onClick={() => navigate("/role/roles")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default CreateRoles;
