"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Pagination,
  Input,
  Button,
  Chip,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Spinner,
  SortDescriptor,
  ChipProps,
  Skeleton,
} from "@heroui/react";
import {
  Search,
  MoreVertical,
  Eye,
  Shield,
  Pause,
  Play,
  Users as UsersIcon,
  CheckCircle2,
  UserX,
  Filter,
  UserCog,
  Wallet,
} from "lucide-react";
import { toast } from "sonner";
import { User, PaginatedResponse, UserFilters } from "@/types/users";
import UserDetailsModal from "./_components/UserDetailsModal";
import PauseUserModal from "./_components/PauseUserModal";
import UpdateBalanceModal from "./_components/UpdateBalanceModal";

const STATUS_COLOR_MAP: Record<string, ChipProps["color"]> = {
  active: "success",
  paused: "danger",
  admin: "warning",
  user: "default",
};

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalWalletBalance, setTotalWalletBalance] = useState(0);
  const [totalActive, setTotalActive] = useState(0);
  const [totalPaused, setTotalPaused] = useState(0);
  const [totalAdmins, setTotalAdmins] = useState(0);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
    column: "created_at",
    direction: "descending",
  });

  const [filters, setFilters] = useState<UserFilters>({
    search: "",
    isAdmin: "all",
    isPaused: "all",
  });

  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [pauseModalOpen, setPauseModalOpen] = useState(false);
  const [userToPause, setUserToPause] = useState<User | null>(null);
  const [balanceModalOpen, setBalanceModalOpen] = useState(false);
  const [userToUpdateBalance, setUserToUpdateBalance] = useState<User | null>(
    null,
  );

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: rowsPerPage.toString(),
        sortBy: (sortDescriptor.column as string) || "created_at",
        sortOrder: sortDescriptor.direction === "ascending" ? "asc" : "desc",
      });

      if (filters.search) params.append("search", filters.search);
      if (filters.isAdmin !== "all")
        params.append("filterAdmin", filters.isAdmin);
      if (filters.isPaused !== "all")
        params.append("filterPaused", filters.isPaused);

      const res = await fetch(`/api/admin/users?${params}`);
      const data: PaginatedResponse<User> = await res.json();

      if (res.ok) {
        setUsers(data.data);
        setTotal(data.total);
        if (data.totalWalletBalance !== undefined) {
          setTotalWalletBalance(data.totalWalletBalance);
        }
        if (data.totalActive !== undefined) setTotalActive(data.totalActive);
        if (data.totalPaused !== undefined) setTotalPaused(data.totalPaused);
        if (data.totalAdmins !== undefined) setTotalAdmins(data.totalAdmins);
      } else {
        toast.error("Failed to load users");
      }
    } catch {
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, sortDescriptor, filters]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchUsers();
    }, 300);

    return () => clearTimeout(timer);
  }, [filters.search]);

  const handleToggleAdmin = async (userId: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/toggle-admin`, {
        method: "POST",
      });
      const result = await res.json();

      if (res.ok) {
        toast.success(result.message);
        fetchUsers();
        if (selectedUser?.id === userId) {
          setSelectedUser(result.user);
        }
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Failed to update user");
    }
  };

  const handleTogglePause = async (userId: string, reason?: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/toggle-pause`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paused_reason: reason }),
      });
      const result = await res.json();

      if (res.ok) {
        toast.success(result.message);
        fetchUsers();
        if (selectedUser?.id === userId) {
          setSelectedUser(result.user);
        }
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Failed to update user");
    }
  };

  const handleViewDetails = (user: User) => {
    setSelectedUser(user);
    setDetailsModalOpen(true);
  };

  const handlePauseClick = (user: User) => {
    if (user.is_paused) {
      handleTogglePause(user.id);
    } else {
      setUserToPause(user);
      setPauseModalOpen(true);
    }
  };

  const handlePauseConfirm = (reason: string) => {
    if (userToPause) {
      handleTogglePause(userToPause.id, reason);
    }
  };

  const handleUpdateBalanceClick = (user: User) => {
    setUserToUpdateBalance(user);
    setBalanceModalOpen(true);
  };

  const handleUpdateBalance = async (
    userId: string,
    amount: number,
    note: string,
    action: "credit" | "debit",
  ) => {
    const res = await fetch(
      `/api/admin/users/${userId}/update-balance/request`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount, note, action }),
      },
    );
    const result = await res.json();

    console.log("results", res);

    if (res.ok) {
      toast.success(
        result.message || "Confirmation email sent. Please check your inbox.",
      );
      setBalanceModalOpen(false);
    } else {
      console.log(result);
      toast.error(result.error || "Failed to initiate balance update");
      throw new Error(result.error);
    }
  };

  const pages = Math.ceil(total / rowsPerPage);

  // Stats calculations
  const stats = useMemo(() => {
    return {
      total: total,
      active: totalActive,
      paused: totalPaused,
      admins: totalAdmins,
      walletBalance: totalWalletBalance,
    };
  }, [total, totalActive, totalPaused, totalAdmins, totalWalletBalance]);

  const renderCell = useCallback((user: User, columnKey: React.Key) => {
    switch (columnKey) {
      case "name":
        return (
          <div className="flex flex-col">
            <p className="font-medium">
              {user.first_name && user.last_name
                ? `${user.first_name} ${user.last_name}`
                : "Unnamed User"}
            </p>
            <p className="text-xs text-subtitle-text">{user.email}</p>
          </div>
        );
      case "phone_number":
        return (
          <p className="text-sm">
            {user.phone_number || <span className="text-gray-400">N/A</span>}
          </p>
        );
      case "is_admin":
        return (
          <Chip
            color={
              user.is_admin ? STATUS_COLOR_MAP.admin : STATUS_COLOR_MAP.user
            }
            size="sm"
            variant="flat"
            startContent={<Shield size={14} />}>
            {user.is_admin ? "Admin" : "User"}
          </Chip>
        );
      case "is_paused":
        return (
          <Chip
            color={
              user.is_paused ? STATUS_COLOR_MAP.paused : STATUS_COLOR_MAP.active
            }
            size="sm"
            variant="flat"
            startContent={
              user.is_paused ? <Pause size={14} /> : <CheckCircle2 size={14} />
            }>
            {user.is_paused ? "Paused" : "Active"}
          </Chip>
        );
      case "onboarding_complete":
        return (
          <Chip
            color={user.onboarding_complete ? "success" : "default"}
            size="sm"
            variant="dot">
            {user.onboarding_complete ? "Complete" : "Incomplete"}
          </Chip>
        );
      case "wallet_balance": {
        const balance = user.wallets
          ? Array.isArray(user.wallets)
            ? user.wallets[0]?.balance
            : user.wallets.balance
          : 0;
        return (
          <p className="font-medium text-sm">
            ₦
            {(balance || 0).toLocaleString("en-NG", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 2,
            })}
          </p>
        );
      }
      case "created_at":
        return (
          <p className="text-sm">
            {new Date(user.created_at).toLocaleDateString()}
          </p>
        );
      case "actions":
        return (
          <div className="relative flex justify-end items-center gap-2">
            <Dropdown>
              <DropdownTrigger>
                <Button isIconOnly size="sm" variant="light">
                  <MoreVertical size={18} />
                </Button>
              </DropdownTrigger>
              <DropdownMenu aria-label="User actions">
                <DropdownItem
                  key="view"
                  startContent={<Eye size={16} />}
                  onPress={() => handleViewDetails(user)}>
                  View Details
                </DropdownItem>
                <DropdownItem
                  key="admin"
                  startContent={<Shield size={16} />}
                  onPress={() => handleToggleAdmin(user.id)}>
                  {user.is_admin ? "Remove Admin" : "Make Admin"}
                </DropdownItem>
                <DropdownItem
                  key="pause"
                  startContent={
                    user.is_paused ? <Play size={16} /> : <Pause size={16} />
                  }
                  color={user.is_paused ? "success" : "danger"}
                  className={user.is_paused ? "" : "text-danger"}
                  onPress={() => handlePauseClick(user)}>
                  {user.is_paused ? "Unpause User" : "Pause User"}
                </DropdownItem>
                <DropdownItem
                  key="update-balance"
                  startContent={<Wallet size={16} />}
                  onPress={() => handleUpdateBalanceClick(user)}>
                  Update Balance
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        );
      default:
        return null;
    }
  }, []);

  const topContent = useMemo(() => {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex justify-between gap-3 items-end">
          <Input
            isClearable
            className="w-full sm:max-w-[44%]"
            placeholder="Search by name or email..."
            startContent={<Search size={18} />}
            value={filters.search}
            onClear={() => setFilters({ ...filters, search: "" })}
            onValueChange={(value) => setFilters({ ...filters, search: value })}
          />
          <div className="flex gap-3">
            <Dropdown>
              <DropdownTrigger>
                <Button
                  variant="flat"
                  startContent={<Filter size={18} />}
                  className="bg-gray-bg">
                  Filter
                </Button>
              </DropdownTrigger>
              <DropdownMenu
                disallowEmptySelection
                aria-label="Filter options"
                closeOnSelect={false}
                selectionMode="multiple">
                <DropdownItem
                  key="all-users"
                  onPress={() => setFilters({ ...filters, isAdmin: "all" })}>
                  All Users
                </DropdownItem>
                <DropdownItem
                  key="admins-only"
                  onPress={() => setFilters({ ...filters, isAdmin: "admin" })}>
                  Admins Only
                </DropdownItem>
                <DropdownItem
                  key="users-only"
                  onPress={() => setFilters({ ...filters, isAdmin: "user" })}>
                  Users Only
                </DropdownItem>
                <DropdownItem
                  key="active-only"
                  onPress={() =>
                    setFilters({ ...filters, isPaused: "active" })
                  }>
                  Active Only
                </DropdownItem>
                <DropdownItem
                  key="paused-only"
                  onPress={() =>
                    setFilters({ ...filters, isPaused: "paused" })
                  }>
                  Paused Only
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-subtitle-text text-sm">
            Total {total} users
          </span>
          <label className="flex items-center text-subtitle-text text-sm">
            Rows per page:
            <select
              className="bg-transparent outline-none text-subtitle-text text-sm ml-2"
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setPage(1);
              }}>
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </label>
        </div>
      </div>
    );
  }, [filters, total]);

  const bottomContent = useMemo(() => {
    return (
      <div className="py-2 px-2 flex justify-between items-center">
        <span className="w-[30%] text-sm text-subtitle-text">
          {users.length > 0
            ? `${(page - 1) * rowsPerPage + 1}-${Math.min(
                page * rowsPerPage,
                total,
              )} of ${total}`
            : "No users"}
        </span>
        <Pagination
          isCompact
          showControls
          showShadow
          color="primary"
          page={page}
          total={pages || 1}
          onChange={setPage}
        />
        <div className="hidden sm:flex w-[30%] justify-end gap-2" />
      </div>
    );
  }, [page, pages, users.length, rowsPerPage, total]);

  return (
    <div className="min-h-screen space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-body-text flex items-center gap-3">
            <div className="bg-gradient-to-br from-primary to-orange-600 p-3 rounded-2xl shadow-lg">
              <UserCog className="text-white" size={28} />
            </div>
            Users Management
          </h1>
          <p className="text-subtitle-text mt-2">
            Manage user accounts, permissions, and access
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <StatsCard
          title="Total Users"
          value={stats.total}
          icon={UsersIcon}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
          loading={loading}
        />
        <StatsCard
          title="Active Users"
          value={stats.active}
          icon={CheckCircle2}
          color="bg-gradient-to-br from-green-500 to-green-600"
          loading={loading}
        />
        <StatsCard
          title="Paused Users"
          value={stats.paused}
          icon={UserX}
          color="bg-gradient-to-br from-red-500 to-red-600"
          loading={loading}
        />
        <StatsCard
          title="Administrators"
          value={stats.admins}
          icon={Shield}
          color="bg-gradient-to-br from-orange-500 to-orange-600"
          loading={loading}
        />
        <StatsCard
          title="Total Wallet Balance"
          value={stats.walletBalance}
          isCurrency
          icon={Wallet}
          color="bg-gradient-to-br from-purple-500 to-purple-600"
          loading={loading}
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-border p-5">
        <Table
          aria-label="Users table with pagination"
          isHeaderSticky
          bottomContent={bottomContent}
          bottomContentPlacement="outside"
          sortDescriptor={sortDescriptor}
          topContent={topContent}
          topContentPlacement="outside"
          onSortChange={setSortDescriptor}
          classNames={{
            wrapper: "min-h-[400px]",
          }}>
          <TableHeader>
            <TableColumn key="name" allowsSorting>
              NAME
            </TableColumn>
            <TableColumn key="phone_number">PHONE</TableColumn>
            <TableColumn key="is_admin" allowsSorting>
              ROLE
            </TableColumn>
            <TableColumn key="is_paused" allowsSorting>
              STATUS
            </TableColumn>
            <TableColumn key="onboarding_complete" allowsSorting>
              ONBOARDING
            </TableColumn>
            <TableColumn key="wallet_balance">WALLET</TableColumn>
            <TableColumn key="created_at" allowsSorting>
              CREATED
            </TableColumn>
            <TableColumn key="actions">ACTIONS</TableColumn>
          </TableHeader>
          <TableBody
            items={users}
            isLoading={loading}
            loadingContent={<Spinner label="Loading users..." />}
            emptyContent={<EmptyState />}>
            {(item) => (
              <TableRow key={item.id}>
                {(columnKey) => (
                  <TableCell>{renderCell(item, columnKey)}</TableCell>
                )}
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Modals */}
      <UserDetailsModal
        user={selectedUser}
        isOpen={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        onToggleAdmin={handleToggleAdmin}
        onTogglePause={(userId) => {
          const user = users.find((u) => u.id === userId);
          if (user) handlePauseClick(user);
        }}
        onUpdateBalance={(userId) => {
          const user = users.find((u) => u.id === userId) || selectedUser;
          if (user) {
            setDetailsModalOpen(false);
            handleUpdateBalanceClick(user);
          }
        }}
      />

      <PauseUserModal
        isOpen={pauseModalOpen}
        onClose={() => setPauseModalOpen(false)}
        onConfirm={handlePauseConfirm}
        userName={
          userToPause?.first_name && userToPause?.last_name
            ? `${userToPause.first_name} ${userToPause.last_name}`
            : userToPause?.email || "User"
        }
      />

      <UpdateBalanceModal
        isOpen={balanceModalOpen}
        onClose={() => setBalanceModalOpen(false)}
        onConfirm={(amount, note, action) =>
          handleUpdateBalance(userToUpdateBalance!.id, amount, note, action)
        }
        userName={
          userToUpdateBalance?.first_name && userToUpdateBalance?.last_name
            ? `${userToUpdateBalance.first_name} ${userToUpdateBalance.last_name}`
            : userToUpdateBalance?.email || "User"
        }
        currentBalance={
          userToUpdateBalance?.wallets
            ? Array.isArray(userToUpdateBalance.wallets)
              ? userToUpdateBalance.wallets[0]?.balance || 0
              : userToUpdateBalance.wallets.balance || 0
            : 0
        }
      />
    </div>
  );
}

interface StatsCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  color: string;
  loading: boolean;
  isCurrency?: boolean;
}

function StatsCard({
  title,
  value,
  icon: Icon,
  color,
  loading,
  isCurrency,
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
          <Skeleton className="h-8 w-16 rounded-lg" />
        ) : (
          <p className="text-3xl font-bold text-body-text">
            {isCurrency
              ? `₦${(value || 0).toLocaleString("en-NG", {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2,
                })}`
              : value}
          </p>
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <UserX className="text-gray-400 mb-4" size={64} />
      <h3 className="text-xl font-semibold text-body-text mb-2">
        No users found
      </h3>
      <p className="text-subtitle-text text-sm">
        Try adjusting your search or filter criteria
      </p>
    </div>
  );
}
