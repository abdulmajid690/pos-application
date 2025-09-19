import Layout from "@/layout/layout";
import { useEffect, useState } from "react";
import { Card, CardHeader } from "@/components/card";
import { Button } from "@/components/button";
import { Input } from "@/components/input";
import { Label } from "@/components/label";
import toast from "react-hot-toast";
import { Checkbox } from "@/components/checkbox";
import apiCall from "@/config/apiCall";
import { useData } from "@/context/dataContext";

const Restock = () => {
  const [restocks, setRestocks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searchRef, setSearchRef] = useState("");
  const [searchResult, setSearchResult] = useState(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    variation_ids: "",
    quantity: "",
    cost_price: "",
    sale_price: "",
    sku: "",
    total_units: "",
    net_cost: "",
    status: false,
    purchase_id: "",
    product_id: "",
    id:""
  });

  const { permissions, isSuper, removeNotificationByReference, removeNotificationBySku } = useData();

  const restockPermission = permissions?.find(
    (role) => role?.name === "productRestock"
  );

  // useEffect(() => {
  //   (async () => {
  //     try {
  //       setLoading(true);
  //       const response = await apiCall(
  //         "get",
  //         "/backend/productRestock",
  //         {},
  //         {},
  //         { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
  //       );
  //       if (response?.code === 200) {
  //         setRestocks(response.data?.rows || []);
  //         setError("");
  //       } else {
  //         setError("Failed to load restocks.");
  //       }
  //     } catch (error) {
  //       setError(error.message || "Error fetching restocks.");
  //     } finally {
  //       setLoading(false);
  //     }
  //   })();
  // }, []);

  // Format input as 0000-00-0-0 with hyphens inserted automatically
  const formatReferenceNumber = (value) => {
    const digits = value.replace(/\D/g, "").slice(0, 8); // max 8 digits: 4+2+1+1
    let formatted = "";
    for (let i = 0; i < digits.length; i++) {
      formatted += digits[i];
      if (i === 3 || i === 5 || i === 6) {
        if (i !== digits.length -1) {
          formatted += "-";
        }
      }
    }
    return formatted;
  };


  const handleSearchInputChange = (e) => {
    const input = e.target.value;
    // const formattedValue = formatReferenceNumber(input);
    setSearchRef(input);
  };

  const handleSearch = async () => {
    // Regex to match 4 digits - 2 digits - 1 digit - 1 digit
    const referenceNumberPattern = /^\d{4}-\d{2}-\d{1}-\d{1}$/;

    if (!searchRef.trim()) {
      setSearchResult(null);
      setSearchError("Please enter a reference number.");
      return;
    }

    // if (!referenceNumberPattern.test(searchRef)) {
    //   setSearchResult(null);
    //   setSearchError("Reference number must be in the format: 0000-00-0-0");
    //   return;
    // }

    setSearchLoading(true);
    setSearchError("");
    setSearchResult(null);
    try {
      const response = await apiCall(
        "get",
        `/backend/productPurchase/get_single_detail/${searchRef}`,
        {},
        {},
        { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
      );
      if (response?.code === 200 && response.data) {
        if (response.data.length === 0) {
          setSearchError("No restock found with that reference number.");
        } else {
          setSearchResult(response.data);
          setFormData({
            variation_ids: response.data.variation_ids
    ? JSON.parse(response.data.variation_ids)
    : [],
            quantity: response.data.quantity || "",
            cost_price: response.data.cost_price || "",
            sale_price: response.data.sale_price || "",
            sku: response.data.sku || "",
            total_units: response.data.total_units || "",
            net_cost: response.data.net_cost || "",
            status: response.data.status === 1,
            purchase_id: response.data.purchase_id || "",
            product_id: response.data.product_id || "",
                 id: response.data.id|| "",
          });
          setEditMode(true);
        }
      } else {
        setSearchError("Error retrieving restock.");
      }
    } catch (err) {
      setSearchError("Error during search.");
    } finally {
      setSearchLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, type, checked, value } = e.target;
    const newValue = type === "checkbox" ? checked : value;
    setFormData({
      ...formData,
      [name]: newValue,
    });
  };

  const handleUpdate = async () => {
    try {
      let formDataForApi = new FormData();
      formDataForApi.append("variation_ids",JSON.stringify(formData.variation_ids));
      formDataForApi.append("quantity", formData.quantity);
      formDataForApi.append("cost_price", formData.cost_price);
      formDataForApi.append("sale_price", formData.sale_price);
      formDataForApi.append("sku", formData.sku);
      formDataForApi.append("total_units", formData.total_units);
      formDataForApi.append("net_cost", formData.sale_price * formData.quantity);
      formDataForApi.append("status", formData.status ? 1 : 0);
      formDataForApi.append("purchase_id", searchResult.purchase_id);
      formDataForApi.append("product_id", searchResult.product_id);

      const response = await apiCall(
        "PUT",
        `/backend/productPurchase/update_single_detail/${formData?.id}`,
      formDataForApi,
        {},
        { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
      );

      if (response?.code === 200) {
        toast.success("Restock details updated successfully!");
        
        // Remove notification from storage when restock is successful
        if (searchResult?.sku) {
          removeNotificationBySku(searchResult.sku);
        }
        if (searchRef) {
          removeNotificationByReference(searchRef);
        }
        
        setSearchResult((prevSearchResult) => ({
          ...prevSearchResult,
          ...formData,
          status: formData.status ? 1 : 0,
        }));
        
        // Clear the form and search result after successful update
        setTimeout(() => {
          setEditMode(false);
          setSearchResult(null);
          setSearchRef("");
          setFormData({
            variation_ids: "",
            quantity: "",
            cost_price: "",
            sale_price: "",
            sku: "",
            total_units: "",
            net_cost: "",
            status: false,
            purchase_id: "",
            product_id: "",
            id:""
          });
        }, 1500);
      } else {
        toast.error("Failed to update restock details.");
      }
    } catch (error) {
      toast.error(error.message || "Error updating restock details.");
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-6 py-10 max-w-[1200px]">
        <Card className="rounded-lg shadow-md p-6 mb-8">
          <CardHeader className="flex items-center justify-between mb-4">
            <h2 className="text-3xl font-semibold text-gray-900">
              Restock List
            </h2>
          </CardHeader>

          <div className="flex items-center mb-6 space-x-4">
            <input
              type="text"
              placeholder="Search by Reference number"
              value={searchRef}
              onChange={handleSearchInputChange}
              className="border border-gray-300 rounded-md p-2 flex-grow focus:outline-none focus:ring-2 focus:ring-primary"
              aria-label="Search by reference number"
              maxLength={11} 
            />
            <Button onClick={handleSearch} disabled={searchLoading} className="text-white">
              {searchLoading ? "Searching..." : "Search"}
            </Button>
          </div>

          {searchResult && editMode ? (
            <Card className="p-6 mb-6 rounded-md shadow-sm border border-gray-200">
              <h3 className="text-xl font-semibold mb-4 text-gray-800">
                Restock Details for Reference: {formData?.sku}
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-gray-700">
                <div>
                  <Label htmlFor="quantity">Quantity</Label>
                  <Input
                    type="text"
                    id="quantity"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="cost_price">Cost Price</Label>
                  <Input
                    type="text"
                    id="cost_price"
                    name="cost_price"
                    value={formData.cost_price}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="sale_price">Sale Price</Label>
                  <Input
                    type="text"
                    id="sale_price"
                    name="sale_price"
                    value={formData.sale_price}
                    onChange={handleInputChange}
                  />
                </div>
                <div>
                  <Label htmlFor="total_units">Total Units</Label>
                  <Input
                    type="text"
                    id="total_units"
                    name="total_units"
                    value={formData.total_units}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="field flex items-center col-span-3">
                  <Checkbox
                    id="status"
                    checked={formData.status}
                    onCheckedChange={(checked) =>
                      setFormData({ ...formData, status: checked })
                    }
                  />
                  <Label htmlFor="status" className="capitalize ml-2">
                    Status
                  </Label>
                </div>
              </div>
              <div className="mt-6 flex gap-2">
                <Button className="text-white" onClick={handleUpdate}>
                  Update
                </Button>
                <Button
                  className="bg-red-500 text-white"
                  onClick={() => setEditMode(false)}
                >
                  Cancel
                </Button>
              </div>
            </Card>
          ) : searchError ? (
            <p className="text-red-600 mb-4">{searchError}</p>
          ) : null}
        </Card>
      </div>
    </Layout>
  );
};

export default Restock;

