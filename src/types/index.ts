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
