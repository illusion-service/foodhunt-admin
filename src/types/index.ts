export interface PasswordFormValues {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface PasswordStrength {
  score: number;
  label: string;
  color: "danger" | "warning" | "success" | "default";
}
