import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";

const useValidation = () => {
  let errors: any = {
    state: "validated",
  };
  const [errorState, setErrorState] = useState<any>({});

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  const numberRegex = /^[0-9]/;

  const handleValidate = (type: string, data: any, validateType: any) => {
    if (validateType == "create") {
      if (type == "branch") {
        if (data?.code?.length == 0) {
          errors.state = "error";
          errors.code = "Code is required.";
        }

        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.title = "Title is required.";
        }

        if (data?.email?.length > 0) {
          let checkReg = emailRegex.test(data?.email);
          if (!checkReg) {
            errors.state = "error";
            errors.email = "Invalid Email.";
          }
        }

        if (data?.contact_no?.length > 0) {
          let checkReg = numberRegex.test(data?.contact_no);
          if (!checkReg) {
            errors.state = "error";
            errors.contact_no = "Please enter valid contact number";
          }
        }
        setErrorState(errors);
      }
      if (type == "user") {
        if (data?.first_name?.length == 0) {
          errors.state = "error";
          errors.first_name = "First Name is required.";
        }
        if (data?.last_name?.length == 0) {
          errors.state = "error";
          errors.last_name = "Last Name is required.";
        }
        if (data?.password?.length == 0) {
          errors.state = "error";
          errors.password = "Password is required.";
        }
        if (data?.pin?.length === 0) {
          errors.state = "error";
          errors.pin = "Pin is required.";
        } else if (data?.pin?.length !== 4) {
          errors.state = "error";
          errors.pin = "Pin must be exactly 4 digits.";
        }
        if (data?.mobile?.length > 0) {
          let checkReg = numberRegex.test(data?.mobile);
          if (!checkReg) {
            errors.state = "error";
            errors.mobile = "Please enter valid mobile number";
          }
        }
        if (data?.email?.length > 0) {
          let checkReg = emailRegex.test(data?.email);
          if (!checkReg) {
            errors.state = "error";
            errors.email = "Invalid Email.";
          }
        }
        setErrorState(errors);
      }

      if (type == "salesman") {
        if (data?.first_name?.length == 0) {
          errors.state = "error";
          errors.first_name = "First Name is required.";
        }
        if (data?.last_name?.length == 0) {
          errors.state = "error";
          errors.last_name = "Last Name is required.";
        }
        if (data?.password?.length == 0) {
          errors.state = "error";
          errors.password = "Password is required.";
        }
        if (data?.pin?.length == 0) {
          errors.state = "error";
          errors.pin = "Pin is required.";
        } else if (data?.pin?.length !== 4) {
          errors.state = "error";
          errors.pin = "Pin must be exactly 4 digits.";
        }
        if (data?.mobile?.length > 0) {
          let checkReg = numberRegex.test(data?.mobile);
          if (!checkReg) {
            errors.state = "error";
            errors.mobile = "Please enter valid mobile number";
          }
        }
        if (data?.email?.length > 0) {
          let checkReg = emailRegex.test(data?.email);
          if (!checkReg) {
            errors.state = "error";
            errors.email = "Invalid Email.";
          }
        }
        setErrorState(errors);
      }

      if (type == "customer") {
        if (data?.first_name?.length == 0) {
          errors.state = "error";
          errors.first_name = "First Name is required.";
        }
        if (data?.last_name?.length == 0) {
          errors.state = "error";
          errors.last_name = "Last Name is required.";
        }
        if (data?.password?.length == 0) {
          errors.state = "error";
          errors.password = "Password is required.";
        }
        if (data?.pin?.length == 0) {
          errors.state = "error";
          errors.pin = "Pin is required.";
        } else if (data?.pin?.length !== 4) {
          errors.state = "error";
          errors.pin = "Pin must be exactly 4 digits.";
        }
        if (data?.mobile?.length > 0) {
          let checkReg = numberRegex.test(data?.mobile);
          if (!checkReg) {
            errors.state = "error";
            errors.mobile = "Please enter valid mobile number";
          }
        }
        if (data?.email?.length > 0) {
          let checkReg = emailRegex.test(data?.email);
          if (!checkReg) {
            errors.state = "error";
            errors.email = "Invalid Email.";
          }
        }
        setErrorState(errors);
      }

      if (type == "supplier") {
        if (data?.name?.length == 0) {
          errors.state = "error";
          errors.name = "Name is required.";
        }
        if (data?.company?.length == 0) {
          errors.state = "error";
          errors.company = "Company is required.";
        }
        if (data?.password?.length == 0) {
          errors.state = "error";
          errors.password = "Password is required.";
        }
        if (data?.pin?.length == 0) {
          errors.state = "error";
          errors.pin = "Pin is required.";
        } else if (data?.pin?.length !== 4) {
          errors.state = "error";
          errors.pin = "Pin must be exactly 4 digits.";
        }
        if (data?.mobile?.length > 0) {
          let checkReg = numberRegex.test(data?.mobile);
          if (!checkReg) {
            errors.state = "error";
            errors.mobile = "Please enter valid mobile number";
          }
        }
        if (data?.email?.length > 0) {
          let checkReg = emailRegex.test(data?.email);
          if (!checkReg) {
            errors.state = "error";
            errors.email = "Invalid Email.";
          }
        }
        setErrorState(errors);
      }

      if (type == "category") {
        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.title = "Title is required.";
        }

        setErrorState(errors);
      }

      if (type == "brand") {
        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.title = "Title is required.";
        }

        setErrorState(errors);
      }
      if (type == "unit") {
        if (data?.name?.length == 0) {
          errors.state = "error";
          errors.name = "Name is required.";
        }
        if (data?.short_name?.length == 0) {
          errors.state = "error";
          errors.short_name = "Short Name is required.";
        }

        setErrorState(errors);
      }

      if (type == "expenseCategory") {
        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.name = "Title is required.";
        }
        setErrorState(errors);
      }
      if (type == "variant") {
        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.title = "Title is required.";
        }
        if (data?.short_name?.length == 0) {
          errors.state = "error";
          errors.short_name = "Short Name is required.";
        }

        setErrorState(errors);
      }

      if (type == "colors") {
        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.title = "Title is required.";
        }
        if (data?.short_name?.length == 0) {
          errors.state = "error";
          errors.short_name = "Short Name is required.";
        }

        setErrorState(errors);
      }

      if (type == "product") {
        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.title = "Title is required.";
        }
        if (data?.description?.length == 0) {
          errors.state = "error";
          errors.description = "Description is required.";
        }
        if (data?.sku?.length == 0) {
          errors.state = "error";
          errors.sku = "sku is required.";
        }
        if (
          data?.cost_price?.length == 0 ||
          !numberRegex.test(data?.cost_price)
        ) {
          errors.state = "error";
          errors.cost_price =
            data?.cost_price?.length == 0
              ? "Cost Price is required."
              : "Cost Price must be in digit";
        }
        if (
          data?.sale_price?.length == 0 ||
          !numberRegex.test(data?.sale_price)
        ) {
          errors.state = "error";
          errors.sale_price =
            data?.sale_price?.length == 0
              ? "Sale Price is required."
              : "Sale Pricee must be in digit";
        }
        if (
          data?.alert_quantity?.length == 0 ||
          !numberRegex.test(data?.alert_quantity)
        ) {
          errors.state = "error";
          errors.alert_quantity =
            data?.alert_quantity?.length == 0
              ? "Alert Quantity is required."
              : "Alert Quantity must be in digit";
        }
        if (
          data?.remaining_quantity?.length == 0 ||
          !numberRegex.test(data?.remaining_quantity)
        ) {
          errors.state = "error";
          errors.remaining_quantity =
            data?.remaining_quantity?.length == 0
              ? "Remaining Quantity is required."
              : "Remaining Quantity must be in digit";
        }

        setErrorState(errors);
      }

      if (type == "cashDrawer") {
        if (data?.name?.length == 0) {
          errors.state = "error";
          errors.name = "Name is required.";
        }
        if (data?.date?.length == 0) {
          errors.state = "error";
          errors.date = "Date is required.";
        }
        if (data?.amount?.length == 0 || !numberRegex.test(data?.amount)) {
          errors.state = "error";
          errors.amount =
            data?.amount?.length == 0
              ? "Amount is required."
              : "Amount must be in digit";
        }

        setErrorState(errors);
      }

      if (type == "discount") {
        if (data?.name?.length == 0) {
          errors.state = "error";
          errors.name = "Name is required.";
        }
        if (data?.type?.length == 0) {
          errors.state = "error";
          errors.type = "Type is required.";
        }
        if (data?.amount?.length == 0 || !numberRegex.test(data?.amount)) {
          errors.state = "error";
          errors.amount =
            data?.amount?.length == 0
              ? "Amount is required."
              : "Amount must be in digit";
        }

        setErrorState(errors);
      }
      if (type == "taxSetting") {
        if (data?.tax_title?.length == 0) {
          errors.state = "error";
          errors.tax_title = "Tax title is required.";
        }
        if (data?.type?.length == 0) {
          errors.state = "error";
          errors.type = "Type is required.";
        }
        if (
          data?.tax_amount?.length == 0 ||
          !numberRegex.test(data?.tax_amount)
        ) {
          errors.state = "error";
          errors.tax_amount =
            data?.tax_amount?.length == 0
              ? "Amount is required."
              : "Amount must be in digit";
        }

        setErrorState(errors);
      }

      if (type == "business") {
        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.title = "Title is required.";
        }
        if (data?.code?.length == 0) {
          errors.state = "error";
          errors.code = "code is required.";
        }
        if (data?.currency?.length == 0) {
          errors.state = "error";
          errors.currency = "currency is required.";
        }
        if (data?.start_date?.length == 0) {
          errors.state = "error";
          errors.start_date = "start date is required.";
        }
        setErrorState(errors);
      }
    } else {
      if (type == "branch") {
        if (data?.code?.length == 0) {
          errors.state = "error";
          errors.code = "Code is required.";
        }

        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.title = "Title is required.";
        }

        if (data?.email?.length > 0) {
          let checkReg = emailRegex.test(data?.email);
          if (!checkReg) {
            errors.state = "error";
            errors.email = "Invalid Email.";
          }
        }

        if (data?.contact_no?.length > 0) {
          let checkReg = numberRegex.test(data?.contact_no);
          if (!checkReg) {
            errors.state = "error";
            errors.contact_no = "Please enter valid contact number";
          }
        }
        setErrorState(errors);
      }
      if (type == "user") {
        if (data?.first_name?.length == 0) {
          errors.state = "error";
          errors.first_name = "First Name is required.";
        }
        if (data?.last_name?.length == 0) {
          errors.state = "error";
          errors.last_name = "Last Name is required.";
        }
        if (data?.pin?.length === 0) {
          errors.state = "error";
          errors.pin = "Pin is required.";
        } else if (data?.pin?.length !== 4) {
          errors.state = "error";
          errors.pin = "Pin must be exactly 4 digits.";
        }
        if (data?.mobile?.length > 0) {
          let checkReg = numberRegex.test(data?.mobile);
          if (!checkReg) {
            errors.state = "error";
            errors.mobile = "Please enter valid mobile number";
          }
        }
        if (data?.email?.length > 0) {
          let checkReg = emailRegex.test(data?.email);
          if (!checkReg) {
            errors.state = "error";
            errors.email = "Invalid Email.";
          }
        }
        setErrorState(errors);
      }

      if (type == "salesman") {
        if (data?.first_name?.length == 0) {
          errors.state = "error";
          errors.first_name = "First Name is required.";
        }
        if (data?.last_name?.length == 0) {
          errors.state = "error";
          errors.last_name = "Last Name is required.";
        }
        if (data?.pin?.length == 0) {
          errors.state = "error";
          errors.pin = "Pin is required.";
        }
        if (data?.mobile?.length > 0) {
          let checkReg = numberRegex.test(data?.mobile);
          if (!checkReg) {
            errors.state = "error";
            errors.mobile = "Please enter valid mobile number";
          }
        }
        if (data?.email?.length > 0) {
          let checkReg = emailRegex.test(data?.email);
          if (!checkReg) {
            errors.state = "error";
            errors.email = "Invalid Email.";
          }
        }
        setErrorState(errors);
      }

      if (type == "customer") {
        if (data?.first_name?.length == 0) {
          errors.state = "error";
          errors.first_name = "First Name is required.";
        }
        if (data?.last_name?.length == 0) {
          errors.state = "error";
          errors.last_name = "Last Name is required.";
        }
        if (data?.pin?.length == 0) {
          errors.state = "error";
          errors.pin = "Pin is required.";
        }
        if (data?.mobile?.length > 0) {
          let checkReg = numberRegex.test(data?.mobile);
          if (!checkReg) {
            errors.state = "error";
            errors.mobile = "Please enter valid mobile number";
          }
        }
        if (data?.email?.length > 0) {
          let checkReg = emailRegex.test(data?.email);
          if (!checkReg) {
            errors.state = "error";
            errors.email = "Invalid Email.";
          }
        }
        setErrorState(errors);
      }

      if (type == "supplier") {
        if (data?.name?.length == 0) {
          errors.state = "error";
          errors.name = "Name is required.";
        }
        if (data?.company?.length == 0) {
          errors.state = "error";
          errors.company = "Company is required.";
        }
        if (data?.pin?.length == 0) {
          errors.state = "error";
          errors.pin = "Pin is required.";
        }
        if (data?.mobile?.length > 0) {
          let checkReg = numberRegex.test(data?.mobile);
          if (!checkReg) {
            errors.state = "error";
            errors.mobile = "Please enter valid mobile number";
          }
        }
        if (data?.email?.length > 0) {
          let checkReg = emailRegex.test(data?.email);
          if (!checkReg) {
            errors.state = "error";
            errors.email = "Invalid Email.";
          }
        }
        setErrorState(errors);
      }

      if (type == "category") {
        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.title = "Title is required.";
        }

        setErrorState(errors);
      }

      if (type == "brand") {
        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.title = "Title is required.";
        }

        setErrorState(errors);
      }
      if (type == "unit") {
        if (data?.name?.length == 0) {
          errors.state = "error";
          errors.name = "Name is required.";
        }
        if (data?.short_name?.length == 0) {
          errors.state = "error";
          errors.short_name = "Short Name is required.";
        }

        setErrorState(errors);
      }

      if (type == "expenseCategory") {
        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.name = "Title is required.";
        }
        setErrorState(errors);
      }
      if (type == "variant") {
        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.title = "Title is required.";
        }
        if (data?.short_name?.length == 0) {
          errors.state = "error";
          errors.short_name = "Short Name is required.";
        }

        setErrorState(errors);
      }

      if (type == "colors") {
        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.title = "Title is required.";
        }
        if (data?.short_name?.length == 0) {
          errors.state = "error";
          errors.short_name = "Short Name is required.";
        }

        setErrorState(errors);
      }

      if (type == "product") {
        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.title = "Title is required.";
        }
        if (data?.description?.length == 0) {
          errors.state = "error";
          errors.description = "Description is required.";
        }
        if (data?.sku?.length == 0) {
          errors.state = "error";
          errors.sku = "sku is required.";
        }
        if (
          data?.cost_price?.length == 0 ||
          !numberRegex.test(data?.cost_price)
        ) {
          errors.state = "error";
          errors.cost_price =
            data?.cost_price?.length == 0
              ? "Cost Price is required."
              : "Cost Price must be in digit";
        }
        if (
          data?.sale_price?.length == 0 ||
          !numberRegex.test(data?.sale_price)
        ) {
          errors.state = "error";
          errors.sale_price =
            data?.sale_price?.length == 0
              ? "Sale Price is required."
              : "Sale Pricee must be in digit";
        }
        if (
          data?.alert_quantity?.length == 0 ||
          !numberRegex.test(data?.alert_quantity)
        ) {
          errors.state = "error";
          errors.alert_quantity =
            data?.alert_quantity?.length == 0
              ? "Alert Quantity is required."
              : "Alert Quantity must be in digit";
        }
        if (
          data?.remaining_quantity?.length == 0 ||
          !numberRegex.test(data?.remaining_quantity)
        ) {
          errors.state = "error";
          errors.remaining_quantity =
            data?.remaining_quantity?.length == 0
              ? "Remaining Quantity is required."
              : "Remaining Quantity must be in digit";
        }

        setErrorState(errors);
      }

      if (type == "cashDrawer") {
        if (data?.name?.length == 0) {
          errors.state = "error";
          errors.name = "Name is required.";
        }
        if (data?.date?.length == 0) {
          errors.state = "error";
          errors.date = "Date is required.";
        }
        if (data?.amount?.length == 0 || !numberRegex.test(data?.amount)) {
          errors.state = "error";
          errors.amount =
            data?.amount?.length == 0
              ? "Amount is required."
              : "Amount must be in digit";
        }

        setErrorState(errors);
      }

      if (type == "discount") {
        if (data?.name?.length == 0) {
          errors.state = "error";
          errors.name = "Name is required.";
        }
        if (data?.type?.length == 0) {
          errors.state = "error";
          errors.type = "Type is required.";
        }
        if (data?.amount?.length == 0 || !numberRegex.test(data?.amount)) {
          errors.state = "error";
          errors.amount =
            data?.amount?.length == 0
              ? "Amount is required."
              : "Amount must be in digit";
        }

        setErrorState(errors);
      }
      if (type == "taxSetting") {
        if (data?.tax_title?.length == 0) {
          errors.state = "error";
          errors.tax_title = "Tax title is required.";
        }
        if (data?.type?.length == 0) {
          errors.state = "error";
          errors.type = "Type is required.";
        }
        if (
          data?.tax_amount?.length == 0 ||
          !numberRegex.test(data?.tax_amount)
        ) {
          errors.state = "error";
          errors.tax_amount =
            data?.tax_amount?.length == 0
              ? "Amount is required."
              : "Amount must be in digit";
        }

        setErrorState(errors);
      }

      if (type == "business") {
        if (data?.title?.length == 0) {
          errors.state = "error";
          errors.title = "Title is required.";
        }
        if (data?.code?.length == 0) {
          errors.state = "error";
          errors.code = "code is required.";
        }
        if (data?.currency?.length == 0) {
          errors.state = "error";
          errors.currency = "currency is required.";
        }
        if (data?.start_date?.length == 0) {
          errors.state = "error";
          errors.start_date = "start date is required.";
        }
        setErrorState(errors);
      }
    }
    return errors.state;
  };

  useEffect(() => {
    if (Object.values(errorState)?.length > 1) {
      Object.values(errorState)?.map((error: any) => {
        if (error != "error") {
          return toast.error(error, {
            duration: 2000,
          });
        }
      });
    }
  }, [errorState]);

  return { handleValidate, errorState };
};

export default useValidation;
