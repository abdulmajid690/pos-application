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

const EditPrinter = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [branch, setBranch] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { printers, setPrinters, handleChange } = useStateContainer();
  const { handleUpdate } = useFunctions();
  const [isUpdating, setIsUpdating] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const branchResponse = await apiCall(
          "get",
          "/backend/branch",
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );
        const getPrinterById = await apiCall(
          "get",
          `/backend/printer/${id}`,
          {},
          {},
          { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
        );

        if (getPrinterById?.code === 200) {
          setPrinters({
            name: getPrinterById.data.name,
            ip: getPrinterById.data.ip,
            port: getPrinterById.data.port,
            type: getPrinterById.data.type,
            no_of_prints: getPrinterById.data.no_of_prints,
            branch_id: getPrinterById.data.branch_id,
          });
        }

        if (branchResponse?.code === 200) {
          setBranch(branchResponse.data?.rows);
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
              Edit Printer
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
                    <Link to="/printer/printers">All Printers</Link>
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
                  <Label htmlFor="name">Name</Label>
                  <Input
                    id="name"
                    value={printers.name}
                    onChange={(e) =>
                      handleChange("printers", "name", e.target.value)
                    }
                  />
                </div>

                <div className="field">
                  <Label htmlFor="ip">Ip</Label>
                  <Input
                    id="ip"
                    value={printers.ip}
                    onChange={(e) =>
                      handleChange("printers", "ip", e.target.value)
                    }
                  />
                </div>

                <div className="field">
                  <Label htmlFor="port">Port</Label>
                  <Input
                    id="port"
                    value={printers.port}
                    onChange={(e) =>
                      handleChange("printers", "port", e.target.value)
                    }
                  />
                </div>

                <div className="field">
                  <Label htmlFor="type">Type</Label>
                  <Input
                    id="type"
                    value={printers.type}
                    onChange={(e) =>
                      handleChange("printers", "type", e.target.value)
                    }
                  />
                </div>
                <div className="field">
                  <Label htmlFor="no_of_prints">No Of Prints</Label>
                  <Input
                    id="no_of_prints"
                    value={printers.no_of_prints}
                    onChange={(e) =>
                      handleChange("printers", "no_of_prints", e.target.value)
                    }
                  />
                </div>

                <div className="field">
                  <Label htmlFor="branch_id">Branch</Label>
                  <Select
                    value={printers.branch_id}
                    onValueChange={(e) =>
                      handleChange("printers", "branch_id", e)
                    }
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
                                    "printer",
                                    "body",
                                    "put",
                                    `/backend/printer/${id}`,
                                    printers,
                                    "/printer/printers"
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
              onClick={() => navigate("/printer/printers")}
            >
              Cancel
            </Button>
          </CardFooter>
        </Card>
      </div>
    </Layout>
  );
};

export default EditPrinter;
