"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import React from "react";
import { useRouter } from "next/navigation";
import { Formik } from "formik";
import * as Yup from "yup";
import { IconButton } from "@mui/material";
import { EyeClosed, EyeIcon } from "lucide-react";
import { AppButton, AppInput } from "@/components";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

interface ILoginReq {
  email: string;
  password: string;
}

const validationSchema = Yup.object({
  email: Yup.string().email().required("Email is required"),
  password: Yup.string().required("Password is required"),
});

const LoginPage = () => {
  const router = useRouter();
  const supabase = createClient();

  const [showPassword, setShowPassword] = React.useState<boolean>(false);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);

  const [initialValues] = React.useState<ILoginReq>({
    email: "",
    password: "",
  });

  const handleSignIn = async (values: ILoginReq) => {
    const { email, password } = values;

    if (!email || !password) {
      toast.error("Email and password are required");
      return;
    }

    setIsLoading(true);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        toast.error(error.message ?? "Failed to login. Please try again.");
        return;
      }

      toast.success("Login successful. Welcome back!");
      router.push("/");
    } catch (err) {
      toast.error("An unexpected error occurred. Please try again.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const togglePassword = () => {
    setShowPassword(!showPassword);
  };

  return (
    <section>
      <div>
        <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
          Welcome <span className="text-primary">Back!</span>
        </h2>
      </div>

      <div className="mt-8">
        <div>
          <p className="text-sm font-medium text-gray-700">Sign in with</p>

          <div className="mt-6">
            <div className="">
              <Formik
                initialValues={initialValues}
                validationSchema={validationSchema}
                enableReinitialize
                onSubmit={async (values) => {
                  handleSignIn(values);
                }}>
                {({
                  handleBlur,
                  handleSubmit,
                  handleChange,
                  values: { email, password },
                }) => (
                  <form onSubmit={handleSubmit}>
                    <div className="flex flex-col gap-4 mt-8">
                      <AppInput
                        fullWidth
                        label="Email"
                        type="text"
                        name="email"
                        placeholder="youremail@email.com"
                        value={email}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />

                      <AppInput
                        fullWidth
                        label="Password"
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="Password"
                        value={password}
                        onChange={handleChange}
                        onBlur={handleBlur}
                        endAdornment={
                          <>
                            {showPassword ? (
                              <IconButton onClick={togglePassword}>
                                <EyeIcon className="w-4 h-4 text-primary" />
                              </IconButton>
                            ) : (
                              <IconButton onClick={togglePassword}>
                                <EyeClosed className="w-4 h-4 text-primary" />
                              </IconButton>
                            )}
                          </>
                        }
                      />
                    </div>

                    <AppButton
                      isFullWidth
                      type="submit"
                      extraClass="!w-full !mt-6 lg:!text-[18px]"
                      isDisabled={isLoading}
                      loading={isLoading}>
                      Login
                    </AppButton>
                  </form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LoginPage;
