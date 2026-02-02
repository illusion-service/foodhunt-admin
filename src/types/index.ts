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

// Notification Types
export type NotificationTargetType = 'ALL' | 'SPECIFIC';
export type NotificationStatus = 'PENDING' | 'SENDING' | 'COMPLETED' | 'FAILED';

export interface NotificationPayload {
  title: string;
  body: string;
  data?: Record<string, unknown>;
  targetType: NotificationTargetType;
  targetUserIds?: string[];
  icon?: string;
  image?: string;
}

export interface NotificationHistory {
  id: string;
  title: string;
  body: string;
  data: Record<string, unknown> | null;
  target_type: NotificationTargetType;
  target_user_count: number;
  sent_count: number;
  failed_count: number;
  status: NotificationStatus;
  sent_by: string | null;
  created_at: string;
  sent_at: string | null;
  sender?: {
    first_name: string;
    last_name: string;
    email: string;
  };
}

export interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  is_active?: boolean;
  created_at: string;
}

export interface NotificationStats {
  totalSent: number;
  successRate: number;
  activeUsers: number;
  recentActivity: number;
}

// Email Notification Types
export type EmailTargetType = "ALL_STORES" | "ALL_USERS" | "SPECIFIC_STORES" | "SPECIFIC_USERS";
export type EmailStatus = "PENDING" | "SENDING" | "COMPLETED" | "FAILED";

export interface EmailPayload {
  subject: string;
  body: string;
  targetType: EmailTargetType;
  targetStoreIds?: string[];
  targetUserIds?: string[];
}

export interface EmailHistory {
  id: string;
  subject: string;
  body: string;
  target_type: EmailTargetType;
  target_count: number;
  sent_count: number;
  failed_count: number;
  status: EmailStatus;
  sent_by: string | null;
  created_at: string;
  sent_at: string | null;
  sender?: {
    first_name: string;
    last_name: string;
    email: string;
  };
}

export interface EmailStats {
  totalSent: number;
  successRate: number;
  recentActivity: number;
}

export interface Store {
  id: string;
  name: string;
  email: string;
  phone_number?: string;
  logo_url?: string;
  is_active?: boolean;
  created_at: string;
}

export type TransactionType = 'credit' | 'debit';
export type TransactionStatus = 'pending' | 'success' | 'failed';

export interface Transaction {
  id: string;
  user_id: string | null;
  amount: number;
  currency: string;
  balance_after: number | null;
  type: TransactionType;
  status: TransactionStatus;
  reference: string | null;
  description: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
  restaurant_id: string | null;
  restaurants?: {
    name: string;
  } | null;
  users?: {
    first_name: string;
    last_name: string;
    email: string;
  } | null;
}

export type PayoutMethod = 'wallet_transfer' | 'bank_transfer';

export interface Payout {
  id: string;
  source_transaction_id: string | null;
  amount: number;
  fee_deducted: number;
  currency: string;
  status: TransactionStatus;
  method: PayoutMethod;
  external_reference: string | null;
  created_at: string;
  restaurant_id: string | null;
  failure_reason: string | null;
  retry_count: number;
  order_id: string | null;
  restaurants?: {
    name: string;
  } | null;
}

export interface EmailChangeRequest {
  id: string;
  restaurant_id: string;
  old_email: string;
  new_email: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
  updated_at: string;
  restaurants?: {
    name: string;
  } | null;
}
