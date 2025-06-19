"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2, MoveRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@mui/material";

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

  const cards = [
    { label: "Total Users", value: stats?.total_users },
    { label: "Admins", value: stats?.total_admins },
    { label: "Restaurants", value: stats?.total_restaurants },
    { label: "Applications", value: stats?.total_applications },
    { label: "Pending Applications", value: stats?.pending_applications },
    { label: "Accepted Applications", value: stats?.accepted_applications },
    { label: "Rejected Applications", value: stats?.rejected_applications },
    { label: "Total Orders", value: stats?.total_orders },
    { label: "Menu Items", value: stats?.total_menu_items },
  ];

  return (
    <div className="p-0 lg:p-4 space-y-8 max-w-7xl mx-auto">
      <h2 className="text-3xl md:text-4xl font-bold">Admin Dashboard</h2>

      {loading || !stats ? (
        <div className="flex justify-center py-20">
          <Loader2 className="animate-spin w-8 h-8 text-gray-500" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {cards.map((card) => (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <p className="text-gray-500 text-sm font-medium mb-1">
                {card.label}
              </p>
              <p className="text-3xl font-semibold text-gray-900">
                {card.value ?? 0}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* USERS TABLE */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">Recent Users</h3>
          <Button
            component={Link}
            variant="text"
            href="/users"
            className="text-sm !text-primary !normal-case !font-semibold">
            View all
            <MoveRight className="ml-2" />
          </Button>
        </div>
        <div className="bg-white border rounded-xl overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-700 font-semibold">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody>
              {recentUsers.map((user) => (
                <tr className="border-t" key={user.id}>
                  <td className="px-4 py-3">
                    {user.first_name} {user.last_name}
                  </td>
                  <td className="px-4 py-3">{user.email}</td>
                  <td className="px-4 py-3">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RESTAURANTS TABLE */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">Recent Restaurants</h3>
          <Button
            component={Link}
            variant="text"
            href="/stores"
            className="text-sm !text-primary !normal-case !font-semibold">
            View all
            <MoveRight className="ml-2" />
          </Button>
        </div>
        <div className="bg-white border rounded-xl overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-700 font-semibold">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Owner</th>
              </tr>
            </thead>
            <tbody>
              {recentRestaurants.map((r) => (
                <tr className="border-t" key={r.id}>
                  <td className="px-4 py-3">{r.name}</td>
                  <td className="px-4 py-3">
                    {r.city}, {r.country}
                  </td>
                  <td className="px-4 py-3">{r.owner_email}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* RECENT ACTIVITY TABLE */}
      <div className="space-y-4">
        <h3 className="text-xl font-semibold">Recent Activity</h3>
        <div className="bg-white border rounded-xl p-6 text-center text-gray-500">
          🚧 Coming soon
        </div>
      </div>
    </div>
  );
}
