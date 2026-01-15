"use client";

import { useState, useEffect } from "react";
import { Search, X, Loader2, UserCircle } from "lucide-react";
import { User } from "@/types";
import { toast } from "sonner";

interface UserSelectorProps {
  selectedUserIds: string[];
  onSelectionChange: (userIds: string[]) => void;
}

export function UserSelector({
  selectedUserIds,
  onSelectionChange,
}: UserSelectorProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showUserList, setShowUserList] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, [searchQuery]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const url = new URL(
        "/api/admin/notifications/users",
        window.location.origin
      );
      if (searchQuery) {
        url.searchParams.set("search", searchQuery);
      }

      const res = await fetch(url.toString());
      const data = await res.json();

      if (res.ok) {
        setUsers(data.users || []);
      } else {
        toast.error("Failed to load users");
      }
    } catch {
      toast.error("Error loading users");
    } finally {
      setLoading(false);
    }
  };

  const toggleUser = (userId: string) => {
    if (selectedUserIds.includes(userId)) {
      onSelectionChange(selectedUserIds.filter((id) => id !== userId));
    } else {
      onSelectionChange([...selectedUserIds, userId]);
    }
  };

  const removeUser = (userId: string) => {
    onSelectionChange(selectedUserIds.filter((id) => id !== userId));
  };

  const selectedUsers = users.filter((u) => selectedUserIds.includes(u.id));

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName?.charAt(0)}${lastName?.charAt(0)}`.toUpperCase();
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-semibold text-label-text">
        Select Users <span className="text-error">*</span>
      </label>

      {/* Selected Users Chips */}
      {selectedUserIds.length > 0 && (
        <div className="flex flex-wrap gap-2 p-3 bg-orange-50 rounded-xl border border-orange-200">
          {selectedUsers.map((user) => (
            <div
              key={user.id}
              className="bg-white px-3 py-2 rounded-lg border border-gray-border flex items-center gap-2 shadow-sm group hover:shadow-md transition-shadow">
              <div className="w-6 h-6 rounded-full bg-gradient-to-br from-primary to-orange-600 flex items-center justify-center text-white text-xs font-semibold">
                {getInitials(user.first_name, user.last_name)}
              </div>
              <span className="text-sm font-medium text-label-text">
                {user.first_name} {user.last_name}
              </span>
              <button
                onClick={() => removeUser(user.id)}
                className="text-gray-400 hover:text-error transition-colors">
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Search Input */}
      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          size={20}
        />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onFocus={() => setShowUserList(true)}
          placeholder="Search users by name or email..."
          className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-border focus:outline-none focus:ring-2 focus:ring-primary transition-all"
        />
      </div>

      {/* User List */}
      {showUserList && (
        <div className="bg-white border border-gray-border rounded-xl shadow-lg max-h-80 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center p-8">
              <Loader2 className="animate-spin text-gray-400" size={24} />
            </div>
          ) : users.length === 0 ? (
            <div className="p-8 text-center text-subtitle-text">
              <UserCircle className="mx-auto mb-2 text-gray-300" size={48} />
              <p className="text-sm">No users found</p>
            </div>
          ) : (
            <div className="p-2 space-y-1">
              {users.map((user) => {
                const isSelected = selectedUserIds.includes(user.id);
                return (
                  <button
                    key={user.id}
                    onClick={() => toggleUser(user.id)}
                    className={`w-full p-3 rounded-lg flex items-center gap-3 transition-all ${
                      isSelected
                        ? "bg-orange-50 border border-primary"
                        : "hover:bg-gray-50"
                    }`}>
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-semibold ${
                        isSelected
                          ? "bg-gradient-to-br from-primary to-orange-600"
                          : "bg-gradient-to-br from-gray-400 to-gray-500"
                      }`}>
                      {getInitials(user.first_name, user.last_name)}
                    </div>
                    <div className="flex-1 text-left">
                      <p className="font-semibold text-label-text text-sm">
                        {user.first_name} {user.last_name}
                      </p>
                      <p className="text-xs text-subtitle-text">{user.email}</p>
                    </div>
                    <div
                      className={`w-5 h-5 rounded border-2 transition-all ${
                        isSelected
                          ? "bg-primary border-primary"
                          : "border-gray-300"
                      }`}>
                      {isSelected && (
                        <svg
                          className="w-full h-full text-white"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor">
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {selectedUserIds.length > 0 && (
        <p className="text-sm text-subtitle-text">
          {selectedUserIds.length} user{selectedUserIds.length !== 1 ? "s" : ""}{" "}
          selected
        </p>
      )}
    </div>
  );
}
