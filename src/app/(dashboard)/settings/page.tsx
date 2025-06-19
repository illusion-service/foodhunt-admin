"use client";
import React, { useState } from "react";
import { Lock, CheckCircle, Eye, EyeOff } from "lucide-react";
import { Formik, Form, Field, FormikProps, FieldProps } from "formik";
import * as Yup from "yup";
import { User, AuthError } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { PasswordFormValues } from "@/types";
import { toast } from "sonner";
import { AppButton, AppInput } from "@/components";
import { Card, Divider, IconButton } from "@mui/material";

// Password validation schema
const passwordSchema = Yup.object().shape({
  currentPassword: Yup.string()
    .required("Current password is required")
    .min(1, "Current password is required"),

  newPassword: Yup.string()
    .required("New password is required")
    .min(8, "Password must be at least 8 characters")
    .matches(/[A-Z]/, "Must contain at least one uppercase letter")
    .matches(/[a-z]/, "Must contain at least one lowercase letter")
    .matches(/[0-9]/, "Must contain at least one number")
    .matches(
      /[!@#$%^&*(),.?":{}|<>]/,
      "Must contain at least one special character"
    ),

  confirmPassword: Yup.string()
    .required("Please confirm your password")
    .oneOf([Yup.ref("newPassword")], "Passwords must match"),
});

const Settings: React.FC = () => {
  const supabase = createClient();
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [showPasswords, setShowPasswords] = useState<{
    current: boolean;
    new: boolean;
    confirm: boolean;
  }>({
    current: false,
    new: false,
    confirm: false,
  });

  const initialValues: PasswordFormValues = {
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  };

  const togglePasswordVisibility = (
    field: keyof typeof showPasswords
  ): void => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const handleSubmit = async (
    values: PasswordFormValues,
    { resetForm }: { resetForm: () => void }
  ): Promise<void> => {
    setIsUpdating(true);

    try {
      // Get current user
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user?.email) {
        throw new Error("Unable to get user information");
      }

      const user: User = userData.user;

      // Verify current password by attempting to sign in
      const { error: authError }: { error: AuthError | null } =
        await supabase.auth.signInWithPassword({
          email: user.email as string,
          password: values.currentPassword,
        });

      if (authError) {
        throw new Error("Current password is incorrect");
      }

      // Update password
      const { error: updateError }: { error: AuthError | null } =
        await supabase.auth.updateUser({
          password: values.newPassword,
        });

      if (updateError) {
        throw new Error(updateError.message || "Failed to update password");
      }

      // Show success message
      toast.success("Password updated successfully!");
      setSuccess(true);
      resetForm();

      // Sign out user after successful password change
      setTimeout(async () => {
        try {
          const { error: signOutError } = await supabase.auth.signOut();
          if (signOutError) {
            console.error("Error signing out:", signOutError);
          }
          // Optionally redirect to login page
          window.location.href = "/login";
        } catch (error) {
          console.error("Error during sign out:", error);
        }
      }, 2000);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to update password";
      toast.error(errorMessage);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-8 min-h-screen h-full">
      <Card className="!shadow-none !border !rounded-xl p-4 lg:p-6">
        <div className="flex items-center space-x-2 pb-0 mb-0">
          <Lock className="text-primary" size={20} />
          <h2 className="text-lg font-semibold">Change Password</h2>
        </div>
        <Divider className="!my-6" />
        <div>
          {success ? (
            <div className="text-center py-8">
              <CheckCircle className="mx-auto text-green-500" size={48} />
              <p className="mt-4 text-lg font-medium">
                Password updated successfully!
              </p>
              <p className="text-sm text-gray-500 mt-2">
                You will be signed out shortly for security purposes.
              </p>
            </div>
          ) : (
            <Formik
              initialValues={initialValues}
              validationSchema={passwordSchema}
              onSubmit={handleSubmit}
              validateOnChange={true}
              validateOnBlur={true}>
              {({
                values,
                isValid,
              }: FormikProps<PasswordFormValues>) => {
                return (
                  <Form className="space-y-6">
                    <div>
                      <Field name="currentPassword">
                        {({ field }: { field: FieldProps["field"] }) => (
                          <div className="relative">
                            <AppInput
                              {...field}
                              fullWidth
                              label="Current Password"
                              placeholder="Enter current password"
                              type={showPasswords.current ? "text" : "password"}
                              endAdornment={
                                <IconButton
                                  type="button"
                                  onClick={() =>
                                    togglePasswordVisibility("current")
                                  }
                                  className="focus:outline-none"
                                  tabIndex={-1}>
                                  {showPasswords.current ? (
                                    <EyeOff
                                      className="text-gray-400"
                                      size={18}
                                    />
                                  ) : (
                                    <Eye className="text-gray-400" size={18} />
                                  )}
                                </IconButton>
                              }
                            />
                          </div>
                        )}
                      </Field>
                    </div>

                    <div>
                      <Field name="newPassword">
                        {({ field }: { field: FieldProps["field"] }) => (
                          <div className="relative">
                            <AppInput
                              {...field}
                              fullWidth
                              name="newPassword"
                              label="New Password"
                              placeholder="Enter new password"
                              type={showPasswords.new ? "text" : "password"}
                              endAdornment={
                                <IconButton
                                  type="button"
                                  onClick={() =>
                                    togglePasswordVisibility("new")
                                  }
                                  className="focus:outline-none"
                                  tabIndex={-1}>
                                  {showPasswords.new ? (
                                    <EyeOff
                                      className="text-gray-400"
                                      size={18}
                                    />
                                  ) : (
                                    <Eye className="text-gray-400" size={18} />
                                  )}
                                </IconButton>
                              }
                            />

                            <p className="mt-1 text-xs text-gray-500">
                              Must include: 8+ characters, uppercase, lowercase,
                              number, and special character
                            </p>
                          </div>
                        )}
                      </Field>
                    </div>

                    <div>
                      <Field name="confirmPassword">
                        {({ field }: { field: FieldProps["field"] }) => (
                          <div className="relative">
                            <AppInput
                              {...field}
                              fullWidth
                              name="confirmPassword"
                              label="Confirm New Password"
                              placeholder="Re-enter new password"
                              type={showPasswords.confirm ? "text" : "password"}
                              endAdornment={
                                <IconButton
                                  type="button"
                                  onClick={() =>
                                    togglePasswordVisibility("confirm")
                                  }
                                  className="focus:outline-none"
                                  tabIndex={-1}>
                                  {showPasswords.confirm ? (
                                    <EyeOff
                                      className="text-gray-400"
                                      size={18}
                                    />
                                  ) : (
                                    <Eye className="text-gray-400" size={18} />
                                  )}
                                </IconButton>
                              }
                            />
                          </div>
                        )}
                      </Field>
                    </div>

                    <div className="pt-4">
                      <AppButton
                        type="submit"
                        extraClass="!w-full !text-white !font-semibold !cursor-pointer"
                        loading={isUpdating}
                        isDisabled={
                          isUpdating || !isValid || !values.newPassword
                        }>
                        Update Password
                      </AppButton>
                    </div>
                  </Form>
                );
              }}
            </Formik>
          )}
        </div>
      </Card>
    </div>
  );
};

export default Settings;
