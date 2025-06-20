"use client";

import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

interface User {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  is_admin: boolean;
  created_at: string;
  is_active: boolean;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [actionType, setActionType] = useState<
    "activate" | "deactivate" | null
  >(null);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (res.ok) {
        setUsers(data);
      } else {
        toast.error("Failed to load users");
      }
    } catch {
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async () => {
    if (!selectedUser || !actionType) return;

    try {
      const res = await fetch(
        `/api/admin/users/${selectedUser.id}/${actionType}`,
        {
          method: "POST",
        }
      );
      const result = await res.json();
      if (res.ok) {
        toast.success(result.message);
        fetchUsers();
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Server error");
    } finally {
      setSelectedUser(null);
      setActionType(null);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const total = users.length;
  const active = users.filter((u) => u.is_active).length;
  const inactive = total - active;

  return (
    <div className="p-4 space-y-8 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold">Users Management</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border text-center">
          <p className="text-gray-500 text-sm">Total Users</p>
          <p className="text-xl font-semibold">{total}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border text-center">
          <p className="text-gray-500 text-sm">Active</p>
          <p className="text-xl font-semibold">{active}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border text-center">
          <p className="text-gray-500 text-sm">Disabled</p>
          <p className="text-xl font-semibold">{inactive}</p>
        </div>
      </div>

      <div className="bg-white border rounded-xl overflow-x-auto">
        {loading ? (
          <div className="flex justify-center p-10">
            <Loader2 className="animate-spin" />
          </div>
        ) : (
          <table className="min-w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-700 font-semibold">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t">
                  <td className="px-4 py-3">
                    {user.first_name} {user.last_name}
                  </td>
                  <td className="px-4 py-3">{user.email}</td>
                  <td className="px-4 py-3">
                    {user.is_active ? "Active" : "Disabled"}
                  </td>
                  <td className="px-4 py-3">
                    {user.is_active ? (
                      <Button
                        variant="outlined"
                        color="error"
                        onClick={() => {
                          setSelectedUser(user);
                          setActionType("deactivate");
                        }}>
                        Deactivate
                      </Button>
                    ) : (
                      <Button
                        variant="outlined"
                        color="success"
                        onClick={() => {
                          setSelectedUser(user);
                          setActionType("activate");
                        }}>
                        Activate
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Dialog
        open={!!selectedUser && !!actionType}
        onClose={() => setSelectedUser(null)}>
        <DialogTitle>Confirm Action</DialogTitle>
        <DialogContent>
          Are you sure you want to {actionType} this user?
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedUser(null)}>Cancel</Button>
          <Button
            onClick={handleAction}
            variant="contained"
            color={actionType === "activate" ? "success" : "error"}>
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}

