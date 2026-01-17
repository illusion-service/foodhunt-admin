"use client";

import { useState, useEffect } from "react";
import {
  Bell,
  Send,
  History,
  Users,
  TrendingUp,
  CheckCircle2,
  Mail,
  Smartphone,
} from "lucide-react";
import { Skeleton, Tabs, Tab } from "@heroui/react";
import { toast } from "sonner";
import { NotificationStats, EmailStats } from "@/types";
import { SendNotificationForm } from "./_components/SendNotificationForm";
import { NotificationHistoryList } from "./_components/NotificationHistoryList";
import { SendEmailForm } from "./_components/SendEmailForm";
import { EmailHistoryList } from "./_components/EmailHistoryList";

export default function NotificationsPage() {
  const [mainTab, setMainTab] = useState<"push" | "email">("push");
  const [subTab, setSubTab] = useState<"send" | "history">("send");
  const [pushStats, setPushStats] = useState<NotificationStats>({
    totalSent: 0,
    successRate: 0,
    activeUsers: 0,
    recentActivity: 0,
  });
  const [emailStats, setEmailStats] = useState<EmailStats>({
    totalSent: 0,
    successRate: 0,
    recentActivity: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    if (mainTab === "push") {
      fetchPushStats();
    } else {
      fetchEmailStats();
    }
  }, [refreshTrigger, mainTab]);

  const fetchPushStats = async () => {
    setLoadingStats(true);
    try {
      const res = await fetch("/api/admin/notifications/stats");
      const data = await res.json();
      if (res.ok) {
        setPushStats(data);
      } else {
        toast.error("Failed to load push stats");
      }
    } catch {
      toast.error("Error loading push stats");
    } finally {
      setLoadingStats(false);
    }
  };

  const fetchEmailStats = async () => {
    setLoadingStats(true);
    try {
      const res = await fetch("/api/admin/email/stats");
      const data = await res.json();
      if (res.ok) {
        setEmailStats(data);
      }
    } catch {
      // Email stats endpoint may not exist yet, silently fail
    } finally {
      setLoadingStats(false);
    }
  };

  const handleNotificationSent = () => {
    setRefreshTrigger((prev) => prev + 1);
    setSubTab("history");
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
            Notifications
          </h1>
          <p className="text-subtitle-text mt-2">
            Send push notifications and emails to your users and stores
          </p>
        </div>
      </div>

      {/* Main Tab Navigation (Push / Email) */}
      <Tabs
        selectedKey={mainTab}
        onSelectionChange={(key) => {
          setMainTab(key as "push" | "email");
          setSubTab("send");
        }}
        color="primary"
        variant="solid"
        classNames={{
          tabList:
            "bg-white rounded-2xl shadow-sm border border-gray-border p-1.5 gap-1",
          cursor: "bg-primary rounded-xl shadow-md",
          tab: "px-6 py-3 rounded-xl font-medium",
          tabContent: "group-data-[selected=true]:text-white",
        }}>
        <Tab
          key="push"
          title={
            <div className="flex items-center gap-2">
              <Smartphone size={18} />
              Push Notifications
            </div>
          }
        />
        <Tab
          key="email"
          title={
            <div className="flex items-center gap-2">
              <Mail size={18} />
              Email Notifications
            </div>
          }
        />
      </Tabs>

      {/* Stats Cards */}
      {mainTab === "push" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Sent"
            value={pushStats.totalSent}
            icon={Send}
            color="bg-gradient-to-br from-blue-500 to-blue-600"
            loading={loadingStats}
          />
          <StatsCard
            title="Success Rate"
            value={`${pushStats.successRate}%`}
            icon={CheckCircle2}
            color="bg-gradient-to-br from-green-500 to-green-600"
            loading={loadingStats}
          />
          <StatsCard
            title="Active Users"
            value={pushStats.activeUsers}
            icon={Users}
            color="bg-gradient-to-br from-purple-500 to-purple-600"
            loading={loadingStats}
          />
          <StatsCard
            title="Recent Activity"
            value={pushStats.recentActivity}
            subtitle="Last 7 days"
            icon={TrendingUp}
            color="bg-gradient-to-br from-orange-500 to-orange-600"
            loading={loadingStats}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <StatsCard
            title="Emails Sent"
            value={emailStats.totalSent}
            icon={Mail}
            color="bg-gradient-to-br from-blue-500 to-blue-600"
            loading={loadingStats}
          />
          <StatsCard
            title="Success Rate"
            value={`${emailStats.successRate}%`}
            icon={CheckCircle2}
            color="bg-gradient-to-br from-green-500 to-green-600"
            loading={loadingStats}
          />
          <StatsCard
            title="Recent Activity"
            value={emailStats.recentActivity}
            subtitle="Last 7 days"
            icon={TrendingUp}
            color="bg-gradient-to-br from-orange-500 to-orange-600"
            loading={loadingStats}
          />
        </div>
      )}

      {/* Sub Tab Navigation (Send / History) */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-border p-1.5 inline-flex gap-1">
        <button
          onClick={() => setSubTab("send")}
          className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center gap-2 ${
            subTab === "send"
              ? "bg-primary text-white shadow-md"
              : "text-label-text hover:bg-accent-light"
          }`}>
          <Send size={18} />
          Send {mainTab === "push" ? "Notification" : "Email"}
        </button>
        <button
          onClick={() => setSubTab("history")}
          className={`px-6 py-3 rounded-xl font-medium transition-all duration-300 flex items-center gap-2 ${
            subTab === "history"
              ? "bg-primary text-white shadow-md"
              : "text-label-text hover:bg-accent-light"
          }`}>
          <History size={18} />
          History
        </button>
      </div>

      {/* Content Area */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-border p-6">
        {mainTab === "push" ? (
          subTab === "send" ? (
            <SendNotificationForm onSuccess={handleNotificationSent} />
          ) : (
            <NotificationHistoryList refreshTrigger={refreshTrigger} />
          )
        ) : subTab === "send" ? (
          <SendEmailForm onSuccess={handleNotificationSent} />
        ) : (
          <EmailHistoryList refreshTrigger={refreshTrigger} />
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
          <Skeleton className="h-9 w-20 rounded-lg" />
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
