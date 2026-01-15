"use client";

import { useState, useEffect } from "react";
import {
  Loader2,
  Search,
  Calendar,
  Users as UsersIcon,
  CheckCircle2,
  XCircle,
  Clock,
  Globe,
  Package,
} from "lucide-react";
import { NotificationHistory, NotificationStatus } from "@/types";
import { toast } from "sonner";

interface NotificationHistoryListProps {
  refreshTrigger: number;
}

export function NotificationHistoryList({
  refreshTrigger,
}: NotificationHistoryListProps) {
  const [notifications, setNotifications] = useState<NotificationHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<NotificationStatus | "ALL">(
    "ALL"
  );
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchNotifications();
  }, [refreshTrigger, searchQuery, statusFilter, page]);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const url = new URL(
        "/api/admin/notifications/history",
        window.location.origin
      );
      url.searchParams.set("page", page.toString());
      url.searchParams.set("limit", "10");

      if (searchQuery) {
        url.searchParams.set("search", searchQuery);
      }

      if (statusFilter !== "ALL") {
        url.searchParams.set("status", statusFilter);
      }

      const res = await fetch(url.toString());
      const data = await res.json();

      if (res.ok) {
        setNotifications(data.notifications || []);
        setTotalPages(data.totalPages || 1);
      } else {
        toast.error("Failed to load notification history");
      }
    } catch {
      toast.error("Error loading notifications");
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: NotificationStatus) => {
    const badges = {
      COMPLETED: {
        color: "bg-green-100 text-green-700 border-green-200",
        icon: CheckCircle2,
        label: "Completed",
      },
      FAILED: {
        color: "bg-red-100 text-red-700 border-red-200",
        icon: XCircle,
        label: "Failed",
      },
      SENDING: {
        color: "bg-blue-100 text-blue-700 border-blue-200",
        icon: Clock,
        label: "Sending",
      },
      PENDING: {
        color: "bg-yellow-100 text-yellow-700 border-yellow-200",
        icon: Clock,
        label: "Pending",
      },
    };

    const badge = badges[status];
    const Icon = badge.icon;

    return (
      <span
        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${badge.color}`}>
        <Icon size={14} />
        {badge.label}
      </span>
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search */}
        <div className="flex-1 relative">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            size={20}
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search notifications..."
            className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-border focus:outline-none focus:ring-2 focus:ring-primary transition-all"
          />
        </div>

        {/* Status Filter */}
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as NotificationStatus | "ALL");
            setPage(1);
          }}
          className="px-4 py-3 rounded-xl border border-gray-border focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-white">
          <option value="ALL">All Status</option>
          <option value="COMPLETED">Completed</option>
          <option value="SENDING">Sending</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
        </select>
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="animate-spin text-primary" size={32} />
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-16">
          <Package className="mx-auto mb-4 text-gray-300" size={64} />
          <p className="text-xl font-semibold text-label-text mb-2">
            No notifications found
          </p>
          <p className="text-subtitle-text">
            {searchQuery || statusFilter !== "ALL"
              ? "Try adjusting your filters"
              : "Send your first notification to get started"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.map((notification) => {
            const successRate =
              notification.sent_count + notification.failed_count > 0
                ? (notification.sent_count /
                    (notification.sent_count + notification.failed_count)) *
                  100
                : 0;

            return (
              <div
                key={notification.id}
                className="bg-white border border-gray-border rounded-xl p-5 hover:shadow-md transition-all duration-300 group">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-label-text mb-1 group-hover:text-primary transition-colors">
                      {notification.title}
                    </h3>
                    <p className="text-sm text-subtitle-text line-clamp-2">
                      {notification.body}
                    </p>
                  </div>
                  {getStatusBadge(notification.status)}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
                  {/* Target Type */}
                  <div className="flex items-center gap-2">
                    {notification.target_type === "ALL" ? (
                      <Globe className="text-primary" size={18} />
                    ) : (
                      <UsersIcon className="text-primary" size={18} />
                    )}
                    <div>
                      <p className="text-xs text-subtitle-text">Target</p>
                      <p className="text-sm font-semibold text-label-text">
                        {notification.target_type === "ALL"
                          ? "All Users"
                          : `${notification.target_user_count} Users`}
                      </p>
                    </div>
                  </div>

                  {/* Sent Count */}
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="text-green-600" size={18} />
                    <div>
                      <p className="text-xs text-subtitle-text">Sent</p>
                      <p className="text-sm font-semibold text-label-text">
                        {notification.sent_count}
                      </p>
                    </div>
                  </div>

                  {/* Failed Count */}
                  <div className="flex items-center gap-2">
                    <XCircle className="text-red-600" size={18} />
                    <div>
                      <p className="text-xs text-subtitle-text">Failed</p>
                      <p className="text-sm font-semibold text-label-text">
                        {notification.failed_count}
                      </p>
                    </div>
                  </div>

                  {/* Date */}
                  <div className="flex items-center gap-2">
                    <Calendar className="text-gray-400" size={18} />
                    <div>
                      <p className="text-xs text-subtitle-text">Sent At</p>
                      <p className="text-sm font-semibold text-label-text">
                        {notification.sent_at
                          ? formatDate(notification.sent_at)
                          : "Not sent"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                {notification.status === "COMPLETED" && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-subtitle-text">Success Rate</span>
                      <span className="font-semibold text-label-text">
                        {successRate.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-green-500 to-green-600 h-full rounded-full transition-all duration-500"
                        style={{ width: `${successRate}%` }}></div>
                    </div>
                  </div>
                )}

                {/* Sender Info */}
                {notification.sender && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <p className="text-xs text-subtitle-text">
                      Sent by{" "}
                      <span className="font-semibold text-label-text">
                        {notification.sender.first_name}{" "}
                        {notification.sender.last_name}
                      </span>
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="px-4 py-2 rounded-lg border border-gray-border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors">
            Previous
          </button>

          <div className="flex items-center gap-2">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              const pageNum = i + 1;
              return (
                <button
                  key={pageNum}
                  onClick={() => setPage(pageNum)}
                  className={`w-10 h-10 rounded-lg transition-all ${
                    page === pageNum
                      ? "bg-primary text-white shadow-md"
                      : "border border-gray-border hover:bg-gray-50"
                  }`}>
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="px-4 py-2 rounded-lg border border-gray-border disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors">
            Next
          </button>
        </div>
      )}
    </div>
  );
}
