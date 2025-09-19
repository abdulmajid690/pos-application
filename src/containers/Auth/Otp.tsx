import React from "react";
import { useNavigate } from "react-router-dom";

import { Button } from "@/components/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/input-otp";
import useFunctions from "@/hooks/useFunction";
import toast from "react-hot-toast";
import { useData } from "@/context/dataContext";

const Otp = () => {
  const navigate = useNavigate();
  const { handleLogout } = useFunctions();
  const [value, setValue] = React.useState("");
    const { permissions, isSuper } = useData();
    const posPermission = permissions?.find(
    (role) => role?.name === "POS"
  );

  const handleGoToDashboard = () => {
    let getUser = JSON.parse(sessionStorage.getItem("user"));

    if (value == getUser?.pin) {

     posPermission.status ? navigate("/cart") : navigate("/dashboard") 
    } else {
      toast.error("Invalid PIN", { duration: 3000 });
    }
  };

  const appendKeyHandler = (key: string) => {
    if (/^\d*$/.test(key)) {
      if (value.length < 4) {
        setValue(value + key);
      }
    }
  };

  const removeKeyHandler = () => {
    if (value.length) {
      let newValue = value.slice(0, -1);
      setValue(newValue);
    }
  };

  const cancelKeyValuesHandler = () => {
    setValue("");
  };
  return (
    <div className="sm:w-[350px] flex flex-col justify-center items-center m-10">
      <InputOTP
        maxLength={4}
        value={value}
        onChange={(value) => setValue(value)}
      >
        <InputOTPGroup>
          <InputOTPSlot
            className="mx-1 border-b-4 border-[#DFDFDF] bg-primary text-white w-14 h-14 flex items-center justify-center"
            index={0}
          />
          <InputOTPSlot
            className="mx-1 border-b-4 border-[#DFDFDF] bg-primary text-white w-14 h-14 flex items-center justify-center"
            index={1}
          />
          <InputOTPSlot
            className="mx-1 border-b-4 border-[#DFDFDF] bg-primary text-white w-14 h-14 flex items-center justify-center"
            index={2}
          />
          <InputOTPSlot
            className="mx-1 border-b-4 border-[#DFDFDF] bg-primary text-white w-14 h-14 flex items-center justify-center"
            index={3}
          />
        </InputOTPGroup>
      </InputOTP>
      <div className="text-center text-sm mt-2">
        {value === "" ? <>Enter your PIN.</> : <></>}
      </div>

      <div className="grid grid-cols-3 gap-[10px] mt-4">
        {[1, 2, 3].map((digit) => (
          <button
            key={digit}
            className="bg-[#EFEFEF] shadow-inners :hove:shadow-primary border-2 border-gray hover:border-primary hover:text-white hover:bg-primary text-[#666666] font-medium py-2 px-4 rounded text-[25px] "
            onClick={() => appendKeyHandler(digit.toString())}
          >
            {digit}
          </button>
        ))}
        {[4, 5, 6].map((digit) => (
          <button
            key={digit}
            className="bg-[#EFEFEF] shadow-inners :hove:shadow-primary border-2 border-gray hover:border-primary hover:text-white hover:bg-primary text-[#666666] font-medium py-2 px-4 rounded text-[25px] "
            onClick={() => appendKeyHandler(digit.toString())}
          >
            {digit}
          </button>
        ))}
        {[7, 8, 9].map((digit) => (
          <button
            key={digit}
            className="bg-[#EFEFEF] shadow-inners :hove:shadow-primary border-2 border-gray hover:border-primary hover:text-white hover:bg-primary text-[#666666] font-medium py-2 px-4 rounded text-[25px] "
            onClick={() => appendKeyHandler(digit.toString())}
          >
            {digit}
          </button>
        ))}
        <button
          className="bg-red-600 shadow-inners :hove:shadow-primary border-2 border-red-600 hover:border-primary hover:text-white hover:bg-primary text-[#fff] font-medium py-2 px-4 rounded text-[15px]"
          onClick={() => cancelKeyValuesHandler()}
        >
          <small>Cancel</small>
        </button>
        <button
          className="bg-[#EFEFEF] shadow-inners :hove:shadow-primary border-2 border-gray hover:border-primary hover:text-white hover:bg-primary text-[#666666] font-medium py-2 px-4 rounded text-[25px] "
          onClick={() => appendKeyHandler("0")}
        >
          0
        </button>
        <button
          className="bg-[#EFEFEF] shadow-inners :hove:shadow-primary border-2 border-gray hover:border-secondary hover:text-white hover:bg-secondary text-[#666666] font-medium py-2 px-4 rounded text-[15px]"
          onClick={() => removeKeyHandler()}
        >
          <small>Clear</small>
        </button>
      </div>
      <div className="mt-3 flex flex-col items-center">
        <Button
          variant="outline"
          className="mt-5 w-[260px] h-10 bg-primary hover:bg-secondary text-white"
          type="submit"
          onClick={handleGoToDashboard}
        >
          SIGN IN
        </Button>
        <Button
          variant="outline"
          className="mt-5 w-[260px] h-10 bg-red-500 hover:bg-secondary text-white"
          type="button"
          onClick={() => handleLogout("post", "/backend/logout", "/")}
        >
          LOG OUT
        </Button>
      </div>
    </div>
  );
};

export default Otp;
