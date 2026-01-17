"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Mail,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Users,
  Store,
  RefreshCw,
} from "lucide-react";
import { Spinner, Chip, Pagination, Button } from "@heroui/react";
import { EmailHistory, EmailStatus, EmailTargetType } from "@/types";

interface EmailHistoryListProps {
  refreshTrigger: number;
}

const STATUS_CONFIG: Record<
  EmailStatus,
  {
    color: "warning" | "primary" | "success" | "danger";
    icon: React.ElementType;
  }
> = {
  PENDING: { color: "warning", icon: Clock },
  SENDING: { color: "primary", icon: RefreshCw },
  COMPLETED: { color: "success", icon: CheckCircle2 },
  FAILED: { color: "danger", icon: XCircle },
};

const TARGET_CONFIG: Record<
  EmailTargetType,
  { label: string; icon: React.ElementType }
> = {
  ALL_USERS: { label: "All Users", icon: Users },
  ALL_STORES: { label: "All Stores", icon: Store },
  SPECIFIC_USERS: { label: "Specific Users", icon: Users },
  SPECIFIC_STORES: { label: "Specific Stores", icon: Store },
};

export function EmailHistoryList({ refreshTrigger }: EmailHistoryListProps) {
  const [emails, setEmails] = useState<EmailHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/email/history?page=${page}&limit=10`);
      const data = await res.json();
      if (res.ok) {
        setEmails(data.data || []);
        setTotalPages(data.totalPages || 1);
      }
    } catch (error) {
      console.error("Failed to fetch email history:", error);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory, refreshTrigger]);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-NG", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <Spinner size="lg" />
      </div>
    );
  }

  if (emails.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-subtitle-text">
        <Mail size={48} className="mb-4 opacity-50" />
        <p className="text-lg font-medium">No emails sent yet</p>
        <p className="text-sm mt-1">Start by sending your first email</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-body-text">Email History</h3>
        <Button
          variant="light"
          size="sm"
          startContent={<RefreshCw size={16} />}
          onPress={fetchHistory}>
          Refresh
        </Button>
      </div>

      <div className="space-y-3">
        {emails.map((email) => {
          const statusConfig = STATUS_CONFIG[email.status];
          const targetConfig = TARGET_CONFIG[email.target_type];
          const StatusIcon = statusConfig.icon;
          const TargetIcon = targetConfig.icon;

          return (
            <div
              key={email.id}
              className="bg-gray-bg rounded-xl p-4 hover:shadow-sm transition-all">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <Mail size={16} className="text-primary flex-shrink-0" />
                    <h4 className="font-semibold text-body-text truncate">
                      {email.subject}
                    </h4>
                  </div>
                  <p className="text-sm text-subtitle-text line-clamp-2 mb-3">
                    {email.body}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-subtitle-text">
                    <div className="flex items-center gap-1">
                      <TargetIcon size={14} />
                      <span>{targetConfig.label}</span>
                    </div>
                    <span>•</span>
                    <span>
                      {email.sent_count}/{email.target_count} sent
                    </span>
                    {email.failed_count > 0 && (
                      <>
                        <span>•</span>
                        <span className="text-danger">
                          {email.failed_count} failed
                        </span>
                      </>
                    )}
                    <span>•</span>
                    <span>{formatDate(email.created_at)}</span>
                  </div>
                </div>
                <Chip
                  color={statusConfig.color}
                  variant="flat"
                  size="sm"
                  startContent={<StatusIcon size={14} />}>
                  {email.status}
                </Chip>
              </div>
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center mt-6">
          <Pagination
            total={totalPages}
            page={page}
            onChange={setPage}
            color="primary"
            showControls
          />
        </div>
      )}
    </div>
  );
}
