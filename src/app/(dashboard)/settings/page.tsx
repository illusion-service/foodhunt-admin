"use client";
import { Field, FieldProps, Form, Formik, FormikProps } from 'formik';
import { CheckCircle, Eye, EyeOff, Lock } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { toast } from 'sonner';
import * as Yup from 'yup';

import { AppButton, AppInput } from '@/components';
import { createClient } from '@/lib/supabase/client';
import { PasswordFormValues } from '@/types';
import { Card, Divider, FormControlLabel, IconButton, Switch } from '@mui/material';
import { AuthError, User } from '@supabase/supabase-js';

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

type DeliveryPricingFormValues = {
  base_fee: number;
  free_distance_km: number;
  fee_per_km: number;
  minimum_delivery_fee: number;
  surge_multiplier: number;
  is_enabled: boolean;
};

const deliveryPricingSchema = Yup.object().shape({
  base_fee: Yup.number().min(0, "Must be 0 or more").required("Required"),
  free_distance_km: Yup.number().min(0, "Must be 0 or more").required("Required"),
  fee_per_km: Yup.number().min(0, "Must be 0 or more").required("Required"),
  minimum_delivery_fee: Yup.number().min(0, "Must be 0 or more").required("Required"),
  surge_multiplier: Yup.number().moreThan(0, "Must be greater than 0").required("Required"),
  is_enabled: Yup.boolean().required(),
});

const Settings: React.FC = () => {
  const supabase = createClient();
  const [isUpdating, setIsUpdating] = useState<boolean>(false);
  const [loadingPricing, setLoadingPricing] = useState<boolean>(true);
  const [savingPricing, setSavingPricing] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);
  const [initialDeliveryPricing, setInitialDeliveryPricing] =
    useState<DeliveryPricingFormValues>({
      base_fee: 1200,
      free_distance_km: 4,
      fee_per_km: 300,
      minimum_delivery_fee: 1200,
      surge_multiplier: 1,
      is_enabled: true,
    });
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

  const loadDeliveryPricing = async (): Promise<void> => {
    try {
      setLoadingPricing(true);
      const response = await fetch("/api/admin/delivery-pricing", {
        method: "GET",
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Failed to load delivery pricing");
      }

      if (payload?.data) {
        setInitialDeliveryPricing({
          base_fee: Number(payload.data.base_fee ?? 1200),
          free_distance_km: Number(payload.data.free_distance_km ?? 4),
          fee_per_km: Number(payload.data.fee_per_km ?? 300),
          minimum_delivery_fee: Number(payload.data.minimum_delivery_fee ?? 1200),
          surge_multiplier: Number(payload.data.surge_multiplier ?? 1),
          is_enabled: Boolean(payload.data.is_enabled ?? true),
        });
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to load delivery pricing settings";
      toast.error(errorMessage);
    } finally {
      setLoadingPricing(false);
    }
  };

  useEffect(() => {
    loadDeliveryPricing();
  }, []);

  const handleDeliveryPricingSubmit = async (
    values: DeliveryPricingFormValues,
  ): Promise<void> => {
    setSavingPricing(true);

    try {
      const response = await fetch("/api/admin/delivery-pricing", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(values),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Failed to update delivery pricing");
      }

      toast.success("Delivery pricing updated successfully");
      if (payload?.data) {
        setInitialDeliveryPricing({
          base_fee: Number(payload.data.base_fee),
          free_distance_km: Number(payload.data.free_distance_km),
          fee_per_km: Number(payload.data.fee_per_km),
          minimum_delivery_fee: Number(payload.data.minimum_delivery_fee),
          surge_multiplier: Number(payload.data.surge_multiplier),
          is_enabled: Boolean(payload.data.is_enabled),
        });
      }
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to update delivery pricing";
      toast.error(errorMessage);
    } finally {
      setSavingPricing(false);
    }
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
    <div className="max-w-2xl mx-auto py-8 min-h-screen h-full space-y-6">
      <Card className="!shadow-none !border !rounded-xl p-4 lg:p-6">
        <div className="flex items-center space-x-2 pb-0 mb-0">
          <h2 className="text-lg font-semibold">Delivery Pricing</h2>
        </div>
        <Divider className="!my-6" />

        {loadingPricing ? (
          <p className="text-sm text-gray-500">Loading delivery pricing...</p>
        ) : (
          <Formik
            initialValues={initialDeliveryPricing}
            enableReinitialize
            validationSchema={deliveryPricingSchema}
            onSubmit={handleDeliveryPricingSubmit}
            validateOnChange
            validateOnBlur>
            {({ values, isValid, setFieldValue }: FormikProps<DeliveryPricingFormValues>) => (
              <Form className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <Field name="base_fee">
                    {({ field }: { field: FieldProps["field"] }) => (
                      <AppInput
                        {...field}
                        fullWidth
                        type="number"
                        label="Base Fee (NGN)"
                        placeholder="1200"
                      />
                    )}
                  </Field>

                  <Field name="minimum_delivery_fee">
                    {({ field }: { field: FieldProps["field"] }) => (
                      <AppInput
                        {...field}
                        fullWidth
                        type="number"
                        label="Minimum Fee (NGN)"
                        placeholder="1200"
                      />
                    )}
                  </Field>

                  <Field name="free_distance_km">
                    {({ field }: { field: FieldProps["field"] }) => (
                      <AppInput
                        {...field}
                        fullWidth
                        type="number"
                        label="Included Distance (km)"
                        placeholder="4"
                      />
                    )}
                  </Field>

                  <Field name="fee_per_km">
                    {({ field }: { field: FieldProps["field"] }) => (
                      <AppInput
                        {...field}
                        fullWidth
                        type="number"
                        label="Fee Per Extra km (NGN)"
                        placeholder="300"
                      />
                    )}
                  </Field>

                  <Field name="surge_multiplier">
                    {({ field }: { field: FieldProps["field"] }) => (
                      <AppInput
                        {...field}
                        fullWidth
                        type="number"
                        label="Surge Multiplier"
                        placeholder="1"
                        inputProps={{ step: "0.01", min: "0.01" }}
                      />
                    )}
                  </Field>
                </div>

                <div className="pt-2">
                  <FormControlLabel
                    control={
                      <Switch
                        checked={values.is_enabled}
                        onChange={(event) =>
                          setFieldValue("is_enabled", event.target.checked)
                        }
                      />
                    }
                    label={
                      values.is_enabled
                        ? "Delivery charges enabled"
                        : "Delivery charges disabled (fee = 0)"
                    }
                  />
                </div>

                <div className="pt-2">
                  <AppButton
                    type="submit"
                    extraClass="!text-white !font-semibold !cursor-pointer"
                    loading={savingPricing}
                    isDisabled={savingPricing || !isValid}>
                    Save Delivery Pricing
                  </AppButton>
                </div>
              </Form>
            )}
          </Formik>
        )}
      </Card>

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
