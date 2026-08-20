import CommonForm from "@/components/common/form";
import { useToast } from "@/components/ui/use-toast";
import { loginFormControls } from "@/config";
import { loginUser } from "@/store/auth-slice";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { ShoppingBag, ShieldCheck, Sparkles } from "lucide-react";

const initialState = {
  email: "",
  password: "",
};

function AuthLogin() {
  const [formData, setFormData] = useState(initialState);
  const dispatch = useDispatch();
  const { toast } = useToast();

  function onSubmit(event) {
    event.preventDefault();

    dispatch(loginUser(formData)).then((data) => {
      if (data?.payload?.success) {
        toast({
          title: data?.payload?.message,
        });
      } else {
        toast({
          title: data?.payload?.message,
          variant: "destructive",
        });
      }
    });
  }

  return (
    <div className="w-full max-w-md">
      {/* Login Card */}
      <div className="rounded-3xl border border-border/50 bg-background p-6 shadow-xl shadow-black/5 sm:p-8">

        {/* Brand */}
        <div className="mb-7 flex items-center justify-center">
          <div className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md">
              <ShoppingBag size={21} />
            </div>

            <span className="text-2xl font-bold tracking-tight">
              Sajilo
              <span className="text-primary">Shop</span>
            </span>
          </div>
        </div>

        {/* Heading */}
        <div className="mb-7 text-center">
          <div className="mb-3 flex justify-center">
            <div className="flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary">
              <Sparkles size={14} />
              Welcome Back
            </div>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Sign in to your account
          </h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Continue your shopping journey with SajiloShop
          </p>
        </div>

        {/* Existing Form */}
        <CommonForm
          formControls={loginFormControls}
          buttonText="Sign In"
          formData={formData}
          setFormData={setFormData}
          onSubmit={onSubmit}
        />

        {/* Register */}
        <div className="mt-6 text-center">
          <p className="text-sm text-muted-foreground">
            Don't have an account?
            <Link
              className="ml-1.5 font-semibold text-primary hover:underline"
              to="/auth/register"
            >
              Create Account
            </Link>
          </p>
        </div>

        {/* Trust Indicators */}
        <div className="mt-7 border-t border-border pt-5">
          <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck size={15} className="text-primary" />
            <span>Secure login • Shop local • Made for Nepal</span>
          </div>
        </div>
      </div>

      {/* Bottom text */}
      <p className="mt-5 text-center text-xs text-muted-foreground">
        By signing in, you agree to SajiloShop's{" "}
        <Link to="/terms" className="underline hover:text-foreground">
          Terms
        </Link>{" "}
        and{" "}
        <Link to="/privacy" className="underline hover:text-foreground">
          Privacy Policy
        </Link>
      </p>
    </div>
  );
}

export default AuthLogin;