"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Users,
  Shield,
  Store,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  ShoppingCart,
  UtensilsCrossed,
  LayoutDashboard,
} from "lucide-react";
import Link from "next/link";
import { Button, Skeleton, Card, CardBody } from "@heroui/react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface DashboardStats {
  total_users: number;
  total_admins: number;
  total_restaurants: number;
  total_applications: number;
  pending_applications: number;
  accepted_applications: number;
  rejected_applications: number;
  total_orders: number;
  total_menu_items: number;
}

interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  created_at: string;
}

interface Restaurant {
  id: string;
  name: string;
  city?: string;
  country?: string;
  owner_email?: string;
}

const COLORS = {
  pending: "#eab308",
  accepted: "#22c55e",
  rejected: "#ef4444",
  users: "#3b82f6",
  restaurants: "#f97316",
  admins: "#a855f7",
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [recentUsers, setRecentUsers] = useState<User[]>([]);
  const [recentRestaurants, setRecentRestaurants] = useState<Restaurant[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/admin/dashboard-stats");
        const data = await res.json();
        if (res.ok) {
          setStats(data);
        } else {
          toast.error(data.error || "Failed to fetch stats");
        }
      } catch (err) {
        console.error("Error fetching dashboard stats:", err);
        toast.error("Server error");
      } finally {
        setLoading(false);
      }
    };

    const fetchRecentData = async () => {
      try {
        const [usersRes, storesRes] = await Promise.all([
          fetch("/api/admin/recent-users"),
          fetch("/api/admin/recent-restaurants"),
        ]);
        const users = await usersRes.json();
        const stores = await storesRes.json();

        if (usersRes.ok) setRecentUsers(users);
        else toast.error("Failed to load recent users");

        if (storesRes.ok) setRecentRestaurants(stores);
        else toast.error("Failed to load recent restaurants");
      } catch {
        toast.error("Error loading recent data");
      }
    };

    fetchStats();
    fetchRecentData();
  }, []);

  const statsConfig = [
    {
      label: "Total Users",
      value: stats?.total_users,
      icon: Users,
      color: "bg-gradient-to-br from-blue-500 to-blue-600",
      href: "/users",
    },
    {
      label: "Admins",
      value: stats?.total_admins,
      icon: Shield,
      color: "bg-gradient-to-br from-purple-500 to-purple-600",
      href: "/users",
    },
    {
      label: "Restaurants",
      value: stats?.total_restaurants,
      icon: Store,
      color: "bg-gradient-to-br from-orange-500 to-orange-600",
      href: "/stores",
    },
    {
      label: "Total Applications",
      value: stats?.total_applications,
      icon: FileText,
      color: "bg-gradient-to-br from-teal-500 to-teal-600",
      href: "/applications",
    },
    {
      label: "Pending Applications",
      value: stats?.pending_applications,
      icon: Clock,
      color: "bg-gradient-to-br from-yellow-500 to-yellow-600",
      href: "/applications",
    },
    {
      label: "Accepted",
      value: stats?.accepted_applications,
      icon: CheckCircle2,
      color: "bg-gradient-to-br from-green-500 to-green-600",
      href: "/applications",
    },
    {
      label: "Rejected",
      value: stats?.rejected_applications,
      icon: XCircle,
      color: "bg-gradient-to-br from-red-500 to-red-600",
      href: "/applications",
    },
    {
      label: "Total Orders",
      value: stats?.total_orders,
      icon: ShoppingCart,
      color: "bg-gradient-to-br from-indigo-500 to-indigo-600",
      href: "#",
    },
    {
      label: "Menu Items",
      value: stats?.total_menu_items,
      icon: UtensilsCrossed,
      color: "bg-gradient-to-br from-pink-500 to-pink-600",
      href: "#",
    },
  ];

  // Prepare data for charts
  const applicationData = stats
    ? [
        {
          name: "Pending",
          value: stats.pending_applications,
          color: COLORS.pending,
        },
        {
          name: "Accepted",
          value: stats.accepted_applications,
          color: COLORS.accepted,
        },
        {
          name: "Rejected",
          value: stats.rejected_applications,
          color: COLORS.rejected,
        },
      ]
    : [];

  const platformData = stats
    ? [
        { name: "Users", count: stats.total_users, fill: COLORS.users },
        {
          name: "Restaurants",
          count: stats.total_restaurants,
          fill: COLORS.restaurants,
        },
        { name: "Admins", count: stats.total_admins, fill: COLORS.admins },
      ]
    : [];

  return (
    <div className="min-h-screen space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-body-text flex items-center gap-3">
            <div className="bg-gradient-to-br from-primary to-orange-600 p-3 rounded-2xl shadow-lg">
              <LayoutDashboard className="text-white" size={28} />
            </div>
            Admin Dashboard
          </h1>
          <p className="text-subtitle-text mt-2">
            Overview of your platform&apos;s performance and statistics
          </p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statsConfig.map((stat) => (
          <StatsCard
            key={stat.label}
            label={stat.label}
            value={stat.value ?? 0}
            icon={stat.icon}
            color={stat.color}
            loading={loading}
            href={stat.href}
          />
        ))}
      </div>

      {/* Charts Section */}
      {!loading && stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Applications Pie Chart */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-border p-6">
            <h3 className="text-lg font-semibold text-body-text mb-4 flex items-center gap-2">
              <FileText size={20} className="text-primary" />
              Applications Overview
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={applicationData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name} ${((percent || 0) * 100).toFixed(0)}%`
                  }
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value">
                  {applicationData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Platform Bar Chart */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-border p-6">
            <h3 className="text-lg font-semibold text-body-text mb-4 flex items-center gap-2">
              <Users size={20} className="text-primary" />
              Platform Overview
            </h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={platformData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="count" fill="#8884d8" radius={[8, 8, 0, 0]}>
                  {platformData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Recent Users */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-body-text">Recent Users</h3>
          <Button
            as={Link}
            href="/users"
            color="primary"
            variant="flat"
            size="sm">
            View All
          </Button>
        </div>
        <Card>
          <CardBody className="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-gray-bg border-b border-gray-border">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-body-text">
                      Name
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-body-text">
                      Email
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-body-text">
                      Joined
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-border">
                  {recentUsers.length > 0 ? (
                    recentUsers.map((user) => (
                      <tr
                        key={user.id}
                        className="hover:bg-gray-bg/50 transition-colors">
                        <td className="px-6 py-4 text-sm text-body-text">
                          {user.first_name} {user.last_name}
                        </td>
                        <td className="px-6 py-4 text-sm text-subtitle-text">
                          {user.email}
                        </td>
                        <td className="px-6 py-4 text-sm text-subtitle-text">
                          {new Date(user.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-6 py-12 text-center text-subtitle-text">
                        No recent users
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Recent Restaurants */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-body-text">
            Recent Restaurants
          </h3>
          <Button
            as={Link}
            href="/stores"
            color="primary"
            variant="flat"
            size="sm">
            View All
          </Button>
        </div>
        <Card>
          <CardBody className="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-gray-bg border-b border-gray-border">
                    <th className="px-6 py-4 text-left text-sm font-semibold text-body-text">
                      Name
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-body-text">
                      Location
                    </th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-body-text">
                      Owner
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-border">
                  {recentRestaurants.length > 0 ? (
                    recentRestaurants.map((r) => (
                      <tr
                        key={r.id}
                        className="hover:bg-gray-bg/50 transition-colors">
                        <td className="px-6 py-4 text-sm text-body-text">
                          {r.name}
                        </td>
                        <td className="px-6 py-4 text-sm text-subtitle-text">
                          {r.city}, {r.country}
                        </td>
                        <td className="px-6 py-4 text-sm text-subtitle-text">
                          {r.owner_email}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={3}
                        className="px-6 py-12 text-center text-subtitle-text">
                        No recent restaurants
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

interface StatsCardProps {
  label: string;
  value: number;
  icon: React.ElementType;
  color: string;
  loading: boolean;
  href: string;
}

function StatsCard({
  label,
  value,
  icon: Icon,
  color,
  loading,
  href,
}: StatsCardProps) {
  const content = (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-border p-5 hover:shadow-md transition-all duration-300 group cursor-pointer">
      <div className="flex items-start justify-between mb-3">
        <div
          className={`${color} p-3 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="text-white" size={24} />
        </div>
      </div>
      <div>
        <p className="text-subtitle-text text-sm font-medium mb-1">{label}</p>
        {loading ? (
          <Skeleton className="h-9 w-16 rounded-lg" />
        ) : (
          <p className="text-3xl font-bold text-body-text">{value}</p>
        )}
      </div>
    </div>
  );

  if (href === "#") {
    return content;
  }

  return <Link href={href}>{content}</Link>;
}
