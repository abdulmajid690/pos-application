import useStateContainer from "./useStateContainer";
import apiCall from "@/config/apiCall";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import useValidation from "./useValidation";
import moment from "moment";
import { useData } from "@/context/dataContext";

const useFunctions = () => {
  const navigate = useNavigate();
  const { setAuth } = useStateContainer();
  const { handleValidate } = useValidation();
  const { handleGetPermissions, setShowConfirm, setDeleteInfo, deleteInfo } =
    useData();

  const handleLogin = async (
    validationType: string,
    method: any,
    endpoint: any,
    data: any,
    route: any
  ) => {
    const validation = handleValidate(validationType, data, "");
    try {
      if (validation == "validated") {
        const response = await apiCall(
          method,
          endpoint,
          data,
          {},
          { Accept: "application/json" }
        );
        if (response?.code == 200) {
          const getRoles = await apiCall(
            "get",
            "/backend/role",
            {},
            {},
            { "x-access-token": response?.data?.token }
          );

          if (getRoles?.code == 200) {
            const findRole = getRoles?.data?.rows?.find(
              (role) => role?.id == response?.data?.user?.role_id
            );
            sessionStorage.setItem(
              "user",
              JSON.stringify({ ...response?.data?.user, role: findRole })
            );
            sessionStorage.setItem(
              "token",
              JSON.stringify(response?.data?.token)
            );

            if (response?.data?.user?.is_superadmin) {
              handleGetPermissions();
              navigate("/dashboard");
            } else {
              navigate(route);
            }
            setAuth({ email: "", password: "" });
            toast.success(response?.message, {
              duration: 3000,
            });
          }
        } else {
          toast.success(response?.message || "Something Went Wrong", {
            duration: 3000,
          });
        }
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Something Went Wrong");
    }
  };

  const handleLogout = async (method: any, endpoint: any, route: any) => {
    try {
      const response = await apiCall(
        method,
        endpoint,
        {},
        {},
        {
          Accept: "application/json",
          "x-access-token": JSON.parse(sessionStorage.getItem("token")),
        }
      );
      if (response?.code == 200) {
        toast.success(response?.message);
        sessionStorage.removeItem("user");
        sessionStorage.removeItem("token");
        navigate(route);
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message);
    }
  };

  const handleCreate = async (
    validationType: string,
    type = "formdata",
    method: any,
    endpoint: any,
    data: any,
    route: any
  ) => {
    try {
      const validation = handleValidate(validationType, data, "create");

      if (validation == "validated") {
        if (type == "formdata") {
          let formData = new FormData();
          Object.entries(data).map(([key, value]: any) => {
            if (
              key == "status" ||
              key == "is_active" ||
              key == "featured" ||
              key == "is_default" ||
              key == "is_online" ||
              key === "pre_selected"
            ) {
              formData.append(key, value ? 1 : 0);
            } else if (key === "color_ids") {
              formData.append(key, JSON.stringify(value));
            } else if (key === "variation_ids") {
              formData.append(key, JSON.stringify(value));
            } else if (key === "user_ids") {
              formData.append(key, JSON.stringify(value));
            } else if (
              key == "expense_date" ||
              key == "purchase_date" ||
              key == "start_date"
            ) {
              formData.append(key, moment(value).format("DD-MM-YYYY"));
            } else if (key == "file") {
              if (value?.imageFile) {
                formData.append(key, value?.imageFile);
              } else {
                formData.append(key, "");
              }
            } else {
              formData.append(key, value);
            }
          });

          const response = await apiCall(
            method,
            endpoint,
            formData,
            {},
            {
              "Content-Type": "multipart/form-data",
              "x-access-token": JSON.parse(sessionStorage.getItem("token")),
            }
          );
          if (response?.code === 200 || response?.code === 201) {
            const remainingAmountText = response?.data?.remainAmount
              ? ` Remaining Amount: ${response.data.remainAmount}`
              : "";

            toast.success(`${response?.message || ""}.${remainingAmountText}`, {
              duration: 5000,
            });

            navigate(route);
          }
        } else {
          let checkIsDefault = Object.keys(data)?.find(
            (key: any) => key == "is_default"
          );
          let checkIsActive = Object.keys(data)?.find(
            (key: any) => key == "is_active"
          );

          if (checkIsDefault) {
            if (data?.is_default != "") {
              data.is_default = data?.is_default ? 1 : 0;
            }
          }

          if (checkIsActive) {
            if (data?.is_active != "") {
              data.is_active = data?.is_active ? 1 : 0;
            }
          }
          if (data?.date) {
            data.date = moment(data?.date).format("DD-MM-YYYY HH:mm");
            // console.log("Formatted date sent in body:", data.date);
          }

          const response = await apiCall(
            method,
            endpoint,
            data,
            {},
            {
              Accept: "application/json",
              "x-access-token": JSON.parse(sessionStorage.getItem("token")),
            }
          );

          if (response?.code == 200) {
            // Show success message with remaining amount
            const remainingAmount = response.data.remainAmount || 0;
            toast.success(`${response?.message}.`, {
              duration: 5000,
            });
            navigate(route);
          }
        }
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message);
    }
  };

  const handleEdit = async (path: any, route: any) => {
    const response = await apiCall(
      "get",
      path,
      {},
      {},
      { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
    );
    if (response?.code == 200) {
      navigate(route);
    }
  };

  const handleUpdate = async (
    validationType: string,
    type = "formdata",
    method: any,
    endpoint: any,
    data: any,
    route: any
  ) => {
    try {
      const validation = handleValidate(validationType, data, "edit");

      if (validation == "validated") {
        if (type == "formdata") {
          let formData = new FormData();
          Object.entries(data).forEach(([key, value]: any) => {
            if (
              key === "status" ||
              key === "is_active" ||
              key === "featured" ||
              key === "is_default" ||
              key === "is_online" ||
              key === "pre_selected"
            ) {
              formData.append(key, value ? 1 : 0);
            } else if (key === "color_ids") {
              formData.append(key, JSON.stringify(value));
            } else if (key === "variation_ids") {
              formData.append(key, JSON.stringify(value));
            } else if (key === "user_ids") {
              formData.append(key, JSON.stringify(value));
            } else if (key == "file") {
              if (value?.imageFile) {
                formData.append(key, value?.imageFile);
              } else {
                formData.append(key, "");
              }
            } else if (
              key == "expense_date" ||
              key == "purchase_date" ||
              key == "start_date"
            ) {
              formData.append(key, moment(value).format("DD-MM-YYYY HH:mm"));
            } else {
              formData.append(key, value);
            }
          });

          const response = await apiCall(
            method,
            endpoint,
            formData,
            {},
            {
              "Content-Type": "multipart/form-data",
              "x-access-token": JSON.parse(sessionStorage.getItem("token")),
            }
          );
          if (response?.code == 200) {
            toast.success(response?.message);
            navigate(route);
          }
        } else {
          let checkIsKeys = Object.keys(data)?.find(
            (key: any) => key == "is_active"
          );
          if (checkIsKeys) {
            data = { ...data, is_active: data?.is_active ? 1 : 0 };
          }
          let checkIsKey = Object.keys(data)?.find(
            (key: any) => key == "is_default"
          );
          if (checkIsKey) {
            data = { ...data, is_default: data?.is_default ? 1 : 0 };
          }

          if (data?.date) {
            data.date = moment(data?.date).format("DD-MM-YYYY HH:mm");
            // console.log("Formatted date sent in body:", data.date);
          }

          const response = await apiCall(
            method,
            endpoint,
            data,
            {},
            {
              Accept: "application/json",
              "x-access-token": JSON.parse(sessionStorage.getItem("token")),
            }
          );
          if (response?.code == 200) {
            toast.success(response?.message);
            setTimeout(() => navigate(route), 1000);
          }
        }
      }
    } catch (error: any) {
      toast.error(error?.response?.data?.message);
    }
  };

  const handleDelete = (path: any, id: number, message: string) => {
    setDeleteInfo({ path, id, message });
    setShowConfirm(true);
  };

  const onConfirmDelete = async () => {
    if (!deleteInfo) return;

    const { path, id, message } = deleteInfo;

    const response = await apiCall(
      "delete",
      path,
      {},
      {},
      { "x-access-token": JSON.parse(sessionStorage.getItem("token")) }
    );

    if (response?.code === 200) {
      toast.success(`${message} ID ${id} deleted successfully`);
      setTimeout(() => location.reload(), 1000);
    }

    setShowConfirm(false);
    setDeleteInfo(null);
  };

  return {
    handleLogin,
    handleLogout,
    handleCreate,
    handleEdit,
    handleUpdate,
    handleDelete,
    onConfirmDelete,
  };
};

export default useFunctions;
