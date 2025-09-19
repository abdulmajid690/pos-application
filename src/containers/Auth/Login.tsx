import { useState } from "react";
import { Input } from "@/components/input";
import { Button } from "@/components/button";
import { Eye, EyeOff, Loader2 } from "lucide-react"; 
import banner from "../../assets/banner2.png";
import logo from "../../assets/logo.png";
import useStateContainer from "@/hooks/useStateContainer";
import useFunctions from "@/hooks/useFunction";

export default function Login() {
  const { auth, handleChange } = useStateContainer();
  const { handleLogin } = useFunctions();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setLoading(true);
    await handleLogin("auth", "post", "/backend/login", auth, "/pin");
    setLoading(false);
  };

  return (
    <div className="w-screen h-screen grid sm:grid-cols-12 gap-3">
      <div className="h-full bg-white-500 sm:col-span-6 sm:block hidden">
        <img className="h-full" src={banner} />
      </div>
      <div className="h-full sm:col-span-6 flex flex-col justify-center items-center">
        <h1 className="text-3xl text-bold">WELCOME !</h1>
        <h4 className="text-primary mb-10">SIGN IN TO YOUR ACCOUNT</h4>
        <div className="sm:w-[350px] flex flex-col justify-center items-center">
          <img src={logo} />
          <Input
            className="mt-5"
            value={auth.email}
            onChange={(e) => handleChange("auth", "email", e.target.value)}
            placeholder="Enter your email.."
          />
          <div className="relative w-full mt-5">
            <Input
              type={showPassword ? "text" : "password"}
              value={auth.password}
              onChange={(e) => handleChange("auth", "password", e.target.value)}
              placeholder="Enter your password.."
              className="pr-10"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute top-1/2 right-3 -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <Button
            variant="outline"
            className="mt-5 w-full h-10 bg-primary hover:bg-secondary text-white flex justify-center items-center gap-2"
            type="submit"
            disabled={loading}
            onClick={handleSubmit}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" size={18} />
                Logging in...
              </>
            ) : (
              "Login"
            )}
          </Button>
        </div>

        <div className="mt-5">
          <a href="#"><b>Terms of Service | </b></a>{" "}
          <a href="#"><b>Privacy Policy | </b></a>{" "}
          <a href="#"><b>Developers API's | </b></a>{" "}
          <a href="#"><b>Contact us </b></a>
        </div>
        <div className="mt-1">
          <p>© 2011-2025 Point of Sale, LLC. All Rights Reserved.</p>
        </div>
        <div className="mt-1">
          <p className="text-primary font-bold">Design & Development by Binary Ops Pvt Ltd</p>
        </div>
      </div>
    </div>
  );
}
