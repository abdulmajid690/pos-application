import { useState, useEffect } from "react";
import { Input } from "@/components/input";
import { Label } from "@/components/label";
import { Button } from "@/components/button";
import { Checkbox } from "@/components/checkbox";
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
} from "@/components/dialog";
import { Eye, EyeOff } from "lucide-react";
import { ColorRing } from "react-loader-spinner";
import apiCall from "@/config/apiCall";
import toast from "react-hot-toast";
import useStateContainer from "@/hooks/useStateContainer";

interface CreateCustomerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCustomerCreated: (customerId: string) => void;
}

const CreateCustomerModal = ({ open, onOpenChange, onCustomerCreated }: CreateCustomerModalProps) => {
  const { customer, setCustomer, handleChange } = useStateContainer();
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
     const user = JSON.parse(sessionStorage.getItem("user") || '{}');
      
    if (open) {
 
      setCustomer({
        first_name: "yahya",
        last_name: "shah",
        email: "yahya@gmail.com",
        password: "12345678",
        pin: "1234",
        mobile: "03219151913",
        address: "Peshawar",
        locality: "Peshawar",
        postcode: "25000",
        license_no: "123456",
        id_number: "12",
        fcm_token: "",
        // @ts-ignore
        branch_id: Number(user.branch.id),
        info: "",
        file: null,
        is_active: true,
        is_online: false,
      });

    }
  }, [open]);





  const handleCreateCustomer = async () => {
    try {
      setIsCreating(true);


      if (!customer.first_name || !customer.last_name || !customer.email || !customer.mobile) {
        toast.error("Please fill in all required fields");
        return;
      }


      const formData = new FormData();
      Object.entries(customer).forEach(([key, value]) => {
        if (key === "file" && value?.imageFile) {
          formData.append("file", value.imageFile);
        } else if (key === "is_active" || key === "is_online") {
          formData.append(key, value ? "1" : "0");
        }
 
        else if (value !== null && value !== undefined) {
          formData.append(key, value.toString());
        }
      });
      

      const response = await apiCall(
        "post",
        "/pos/customer", 
        formData,
        {},
        {
          "x-access-token": JSON.parse(sessionStorage.getItem("token") || '""'),
        }
      );

      if (response.code === 200 || response.code === 201) {
        toast.success("Customer created successfully!");
        onCustomerCreated(response.data.id.toString());
        onOpenChange(false);
      } else {
        toast.error(response.message || "Failed to create customer");
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Error creating customer");
      console.error("Error creating customer:", error);
    } finally {
      setIsCreating(false);
    }
  };

  const renderField = (key: string, value: any, index: number) => {
    switch (key) {
    
      case "first_name":
        return (
          <div className="field" key={index}>
            <Label htmlFor="">First Name *</Label>
            <Input
              value={value}
              onChange={(e) => handleChange("customer", key, e.target.value)}
              placeholder="Enter first name"
              required
            />
          </div>
        );
      case "last_name":
        return (
          <div className="field" key={index}>
            <Label htmlFor="">Last Name *</Label>
            <Input
              value={value}
              onChange={(e) => handleChange("customer", key, e.target.value)}
              placeholder="Enter last name"
              required
            />
          </div>
        );
      case "email":
        return (
          <div className="field" key={index}>
            <Label htmlFor="">Email *</Label>
            <Input
              value={value}
              type="email"
              onChange={(e) => handleChange("customer", key, e.target.value)}
              placeholder="Enter email address"
              required
            />
          </div>
        );
      case "mobile":
        return (
          <div className="field" key={index}>
            <Label htmlFor="">Mobile *</Label>
            <Input
              value={value}
              onChange={(e) => handleChange("customer", key, e.target.value)}
              placeholder="Enter mobile number"
              required
            />
          </div>
        );
      case "password":
        return (
          <div className="field relative" key={index}>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={value || ""}
              autoComplete="new-password"
              onChange={(e) => handleChange("customer", key, e.target.value)}
              className="pr-10"
              placeholder="Enter password (optional)"
            />
            <div
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-[33px] cursor-pointer text-gray-500"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </div>
          </div>
        );
      case "license_no":
        return (
          <div className="field" key={index}>
            <Label htmlFor="">License No</Label>
            <Input
              value={value}
              onChange={(e) => handleChange("customer", key, e.target.value)}
              placeholder="Enter license number"
            />
          </div>
        );
      case "id_number":
        return (
          <div className="field" key={index}>
            <Label htmlFor="">ID Number</Label>
            <Input
              value={value}
              onChange={(e) => handleChange("customer", key, e.target.value)}
              placeholder="Enter ID number"
            />
          </div>
        );
      case "address":
        return (
          <div className="field" key={index}>
            <Label htmlFor="">Address</Label>
            <Input
              value={value}
              onChange={(e) => handleChange("customer", key, e.target.value)}
              placeholder="Enter address"
            />
          </div>
        );
      case "locality":
        return (
          <div className="field" key={index}>
            <Label htmlFor="">Locality</Label>
            <Input
              value={value}
              onChange={(e) => handleChange("customer", key, e.target.value)}
              placeholder="Enter locality"
            />
          </div>
        );
      case "postcode":
        return (
          <div className="field" key={index}>
            <Label htmlFor="">Postcode</Label>
            <Input
              value={value}
              onChange={(e) => handleChange("customer", key, e.target.value)}
              placeholder="Enter postcode"
            />
          </div>
        );
      case "pin":
        return (
          <div className="field" key={index}>
            <Label htmlFor="">PIN</Label>
            <Input
              value={value}
              onChange={(e) => handleChange("customer", key, e.target.value)}
              placeholder="Enter PIN"
            />
          </div>
        );
      case "info":
        return (
          <div className="field" key={index}>
            <Label htmlFor="">Additional Info</Label>
            <Input
              value={value}
              onChange={(e) => handleChange("customer", key, e.target.value)}
              placeholder="Enter additional information"
            />
          </div>
        );
      case "is_active":
        return (
          <div className="field flex items-center" key={index}>
            <Checkbox
              id={key}
              checked={value}
              onClick={() =>
                setCustomer({
                  ...customer,
                  [key]: !customer.is_active,
                })
              }
            />
            <Label htmlFor={key} className="capitalize ml-2">
              Active
            </Label>
          </div>
        );
      case "is_online":
        return (
          <div className="field flex items-center" key={index}>
            <Checkbox
              id={key}
              checked={value}
              onClick={() =>
                setCustomer({
                  ...customer,
                  [key]: !customer.is_online,
                })
              }
            />
            <Label htmlFor={key} className="capitalize ml-2">
              Online
            </Label>
          </div>
        );
      case "file":
        return (
          <div className="field" key={index}>
            <Label htmlFor="" className="capitalize">
              Profile Image
            </Label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setCustomer({
                  ...customer,
                  file: e.target.files?.[0] ? {
                    imageFile: e.target.files[0],
                    name: e.target.value,
                  } : null,
                })
              }
            />
          </div>
        );
      case "fcm_token":
        // Skip FCM token in POS interface
        return null;
      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create New Customer</DialogTitle>
        </DialogHeader>
        
        <div className="py-4">
          {loading ? (
            <div className="flex justify-center py-5">
              <ColorRing
                visible={true}
                height="80"
                width="80"
                ariaLabel="color-ring-loading"
                wrapperStyle={{}}
                wrapperClass="color-ring-wrapper"
                colors={["#0F172A", "#0F172A", "#0F172A", "#0F172A", "#0F172A"]}
              />
            </div>
          ) : (
            <div className="input-fields grid grid-cols-2 gap-4">
              {Object.entries(customer)?.map(([key, value], index) => 
                renderField(key, value, index)
              ).filter(Boolean)}
            </div>
          )}
        </div>

        <DialogFooter className="flex justify-end gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isCreating}
          >
            Cancel
          </Button>
          <Button
            className="bg-primary text-white"
            onClick={handleCreateCustomer}
            disabled={isCreating || loading}
          >
            {isCreating ? (
              <ColorRing
                visible={true}
                wrapperStyle={{
                  width: "20px",
                  height: "20px",
                }}
                ariaLabel="loading"
                colors={["#ffffff", "#ffffff", "#ffffff", "#ffffff", "#ffffff"]}
              />
            ) : (
              "Create Customer"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateCustomerModal;

