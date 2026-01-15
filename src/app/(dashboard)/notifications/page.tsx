"use client";

import { useState, useEffect } from "react";
import {
  Bell,
  Send,
  History,
  Users,
  TrendingUp,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { NotificationStats } from "@/types";
import { SendNotificationForm } from "./_components/SendNotificationForm";
import { NotificationHistoryList } from "./_components/NotificationHistoryList";

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState<"send" | "history">("send");
  const [stats, setStats] = useState<NotificationStats>({
    totalSent: 0,
    successRate: 0,
    activeUsers: 0,
    recentActivity: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    fetchStats();
  }, [refreshTrigger]);

  const fetchStats = async () => {
    setLoadingStats(true);
    try {
      const res = await fetch("/api/admin/notifications/stats");
      const data = await res.json();
      if (res.ok) {
        setStats(data);
      } else {
        toast.error("Failed to load stats");
      }
    } catch {
      toast.error("Error loading stats");
    } finally {
      setLoadingStats(false);
    }
  };

  const handleNotificationSent = () => {
    setRefreshTrigger((prev) => prev + 1);
    setActiveTab("history");
  };

  return (
    <div className="min-h-screen space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-body-text flex items-center gap-3">
            <div className="bg-gradient-to-br from-primary to-orange-600 p-3 rounded-2xl shadow-lg">
              <Bell className="text-white" size={28} />
            </div>
            Push Notifications
          </h1>
          <p className="text-subtitle-text mt-2">
            Send customized notifications to your users
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Sent"
          value={stats.totalSent}
          icon={Send}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
          loading={loadingStats}
        />
        <StatsCard
          title="Success Rate"
          value={`${stats.successRate}%`}
          icon={CheckCircle2}
          color="bg-gradient-to-br from-green-500 to-green-600"
          loading={loadingStats}
        />
        <StatsCard
          title="Active Users"
          value={stats.activeUsers}
          icon={Users}
          color="bg-gradient-to-br from-purple-500 to-purple-600"
          loading={loadingStats}
        />
        <StatsCard
          title="Recent Activity"
          value={stats.recentActivity}
          subtitle="Last 7 days"
          icon={TrendingUp}
          color="bg-gradient-to-br from-orange-500 to-orange-600"
          loading={loadingStats}
        />
      </div>

      {/* Tab Navigation */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-border p-1.5 inline-flex gap-1">
        <button
          onClick={() => setActiveTab("send")}
          className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center gap-2 ${
            activeTab === "send"
              ? "bg-primary text-white shadow-md"
              : "text-label-text hover:bg-accent-light"
          }`}>
          <Send size={18} />
          Send Notification
        </button>
        <button
          onClick={() => setActiveTab("history")}
          className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center gap-2 ${
            activeTab === "history"
              ? "bg-primary text-white shadow-md"
              : "text-label-text hover:bg-accent-light"
          }`}>
          <History size={18} />
          History
        </button>
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-border p-6">
        {activeTab === "send" ? (
          <SendNotificationForm onSuccess={handleNotificationSent} />
        ) : (
          <NotificationHistoryList refreshTrigger={refreshTrigger} />
        )}
      </div>
    </div>
  );
}

interface StatsCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: React.ElementType;
  color: string;
  loading: boolean;
}

function StatsCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  loading,
}: StatsCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-border p-5 hover:shadow-md transition-all duration-300 group">
      <div className="flex items-start justify-between mb-3">
        <div
          className={`${color} p-3 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="text-white" size={24} />
        </div>
      </div>
      <div>
        <p className="text-subtitle-text text-sm font-medium mb-1">{title}</p>
        {loading ? (
          <div className="flex items-center gap-2">
            <Loader2 className="animate-spin text-gray-400" size={20} />
            <span className="text-gray-400">Loading...</span>
          </div>
        ) : (
          <p className="text-3xl font-bold text-body-text">{value}</p>
        )}
        {subtitle && (
          <p className="text-xs text-subtitle-text mt-1">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
