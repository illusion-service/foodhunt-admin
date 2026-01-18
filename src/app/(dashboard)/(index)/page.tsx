"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Users,
  Store,
  FileText,
  Clock,
  CheckCircle2,
  XCircle,
  ShoppingCart,
  UtensilsCrossed,
  LayoutDashboard,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import {
  Button,
  Skeleton,
  Card,
  CardBody,
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  User as HeroUser,
} from "@heroui/react";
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
import { motion } from "framer-motion";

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
  const [loading, setLoading] = useState(true);
  const [recentUsers, setRecentUsers] = useState<User[]>([]);
  const [recentRestaurants, setRecentRestaurants] = useState<Restaurant[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [statsRes, usersRes, storesRes] = await Promise.all([
          fetch("/api/admin/dashboard-stats"),
          fetch("/api/admin/recent-users"),
          fetch("/api/admin/recent-restaurants"),
        ]);

        const statsData = await statsRes.json();
        const usersData = await usersRes.json();
        const storesData = await storesRes.json();

        if (statsRes.ok) setStats(statsData);
        else toast.error(statsData.error || "Failed to fetch stats");

        if (usersRes.ok) setRecentUsers(usersData);
        if (storesRes.ok) setRecentRestaurants(storesData);
      } catch (err) {
        console.error("Error loading dashboard data:", err);
        toast.error("Error loading dashboard data");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const statsConfig = [
    {
      label: "Total Users",
      value: stats?.total_users,
      icon: Users,
      color: "from-blue-500 to-blue-600",
      href: "/users",
    },
    // {
    //   label: "Admins",
    //   value: stats?.total_admins,
    //   icon: Shield,
    //   color: "from-purple-500 to-purple-600",
    //   href: "/users",
    // },
    {
      label: "Restaurants",
      value: stats?.total_restaurants,
      icon: Store,
      color: "from-orange-500 to-orange-600",
      href: "/stores",
    },
    {
      label: "Total Applications",
      value: stats?.total_applications,
      icon: FileText,
      color: "from-teal-500 to-teal-600",
      href: "/applications",
    },
    {
      label: "Pending",
      value: stats?.pending_applications,
      icon: Clock,
      color: "from-yellow-500 to-yellow-600",
      href: "/applications",
    },
    {
      label: "Accepted",
      value: stats?.accepted_applications,
      icon: CheckCircle2,
      color: "from-green-500 to-green-600",
      href: "/applications",
    },
    {
      label: "Rejected",
      value: stats?.rejected_applications,
      icon: XCircle,
      color: "from-red-500 to-red-600",
      href: "/applications",
    },
    {
      label: "Total Orders",
      value: stats?.total_orders,
      icon: ShoppingCart,
      color: "from-indigo-500 to-indigo-600",
      href: "/orders",
    },
    {
      label: "Menu Items",
      value: stats?.total_menu_items,
      icon: UtensilsCrossed,
      color: "from-pink-500 to-pink-600",
      href: "/stores",
    },
  ];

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

  const CustomTooltip = ({
    active,
    payload,
    label,
  }: {
    active?: boolean;
    payload?: any[];
    label?: string;
  }) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-4 rounded-xl shadow-lg border border-gray-100">
          <p className="font-semibold text-gray-800 mb-1">{label}</p>
          <p className="text-sm" style={{ color: payload[0].fill }}>
            {`${payload[0].name}: ${payload[0].value}`}
          </p>
        </div>
      );
    }
    return null;
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    show: { y: 0, opacity: 1 },
  };

  return (
    <div className="min-h-screen space-y-8 pb-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
            <div className="bg-gradient-to-br from-primary to-orange-600 p-3 rounded-2xl shadow-lg shadow-primary/20">
              <LayoutDashboard className="text-white" size={28} />
            </div>
            Admin Dashboard
          </h1>
          <p className="text-gray-500 mt-2 ml-16">
            Overview of your platform&apos;s performance and statistics
          </p>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
        {statsConfig.map((stat) => (
          <motion.div key={stat.label} variants={itemVariants}>
            <StatsCard
              label={stat.label}
              value={stat.value ?? 0}
              icon={stat.icon}
              color={stat.color}
              loading={loading}
              href={stat.href}
            />
          </motion.div>
        ))}
      </motion.div>

      {/* Charts Section */}
      {!loading && stats && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Applications Pie Chart */}
          <Card className="border-none shadow-sm bg-white/50 backdrop-blur-md">
            <CardBody className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <FileText size={20} className="text-blue-500" />
                </div>
                Applications Overview
              </h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={applicationData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value">
                      {applicationData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={entry.color}
                          strokeWidth={0}
                        />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      iconType="circle"
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>

          {/* Platform Bar Chart */}
          <Card className="border-none shadow-sm bg-white/50 backdrop-blur-md">
            <CardBody className="p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-6 flex items-center gap-2">
                <div className="p-2 bg-purple-50 rounded-lg">
                  <Users size={20} className="text-purple-500" />
                </div>
                Platform Overview
              </h3>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={platformData} barSize={40}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      opacity={0.3}
                    />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#6b7280", fontSize: 12 }}
                      dy={10}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#6b7280", fontSize: 12 }}
                    />
                    <Tooltip
                      cursor={{ fill: "transparent" }}
                      content={<CustomTooltip />}
                    />
                    <Bar dataKey="count" radius={[8, 8, 8, 8]}>
                      {platformData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardBody>
          </Card>
        </motion.div>
      )}

      {/* Recent Users Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xl font-bold text-gray-800">Recent Users</h3>
          <Button
            as={Link}
            href="/users"
            color="primary"
            variant="light"
            endContent={<ArrowRight size={16} />}
            className="font-medium">
            View All
          </Button>
        </div>
        <Card className="border-none shadow-sm">
          <Table aria-label="Recent users table" removeWrapper>
            <TableHeader>
              <TableColumn>USER</TableColumn>
              <TableColumn>EMAIL</TableColumn>
              <TableColumn>JOINED</TableColumn>
            </TableHeader>
            <TableBody emptyContent="No recent users found">
              {recentUsers.map((user) => (
                <TableRow key={user.id} className="hover:bg-gray-50/50">
                  <TableCell>
                    <HeroUser
                      name={`${user.first_name} ${user.last_name}`}
                      description={user.email}
                      avatarProps={{
                        src: `https://ui-avatars.com/api/?name=${user.first_name}+${user.last_name}&background=random`,
                      }}
                    />
                  </TableCell>
                  <TableCell className="text-gray-500">{user.email}</TableCell>
                  <TableCell className="text-gray-500">
                    {new Date(user.created_at).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </motion.div>

      {/* Recent Restaurants Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
        className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <h3 className="text-xl font-bold text-gray-800">
            Recent Restaurants
          </h3>
          <Button
            as={Link}
            href="/stores"
            color="primary"
            variant="light"
            endContent={<ArrowRight size={16} />}
            className="font-medium">
            View All
          </Button>
        </div>
        <Card className="border-none shadow-sm">
          <Table aria-label="Recent restaurants table" removeWrapper>
            <TableHeader>
              <TableColumn>RESTAURANT</TableColumn>
              <TableColumn>LOCATION</TableColumn>
              <TableColumn>OWNER</TableColumn>
            </TableHeader>
            <TableBody emptyContent="No recent restaurants found">
              {recentRestaurants.map((r) => (
                <TableRow key={r.id} className="hover:bg-gray-50/50">
                  <TableCell>
                    <div className="font-semibold text-gray-800">{r.name}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-gray-500">
                      <div className="w-1.5 h-1.5 rounded-full bg-gray-300"></div>
                      {r.city}, {r.country}
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-500">
                    {r.owner_email}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      </motion.div>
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
    <div className="relative overflow-hidden bg-white rounded-2xl p-6 shadow-sm border border-gray-100/50 hover:shadow-lg hover:border-primary/20 transition-all duration-300 group">
      <div
        className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${color} opacity-10 rounded-bl-[100px] -mr-4 -mt-4 transition-transform group-hover:scale-110`}
      />

      <div className="flex items-start justify-between mb-4 relative z-10">
        <div
          className={`bg-gradient-to-br ${color} p-3 rounded-xl shadow-md group-hover:scale-110 transition-transform duration-300 ring-4 ring-white`}>
          <Icon className="text-white" size={22} />
        </div>
        {href !== "#" && (
          <div className="bg-gray-50 p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity -mr-2 -mt-2">
            <ArrowRight size={14} className="text-gray-400" />
          </div>
        )}
      </div>

      <div className="relative z-10">
        <p className="text-gray-500 text-sm font-medium mb-1 tracking-wide">
          {label}
        </p>
        {loading ? (
          <Skeleton className="h-9 w-24 rounded-lg" />
        ) : (
          <div className="flex items-baseline gap-2">
            <h4 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              {value.toLocaleString()}
            </h4>
          </div>
        )}
      </div>
    </div>
  );

  if (href === "#") {
    return content;
  }

  return (
    <Link href={href} className="block h-full">
      {content}
    </Link>
  );
}
