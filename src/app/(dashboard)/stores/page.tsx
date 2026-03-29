"use client";

import {
    CheckCircle2, CreditCard, Eye, FileText, Filter, MoreVertical, Pause, Play, Search, Shield,
    Store as StoreIcon, XCircle
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

import { PaginatedResponse, Restaurant, RestaurantFilters } from '@/types/restaurants';
import {
    Button, Chip, ChipProps, Dropdown, DropdownItem, DropdownMenu, DropdownTrigger, Input,
    Pagination, Skeleton, SortDescriptor, Spinner, Table, TableBody, TableCell, TableColumn,
    TableHeader, TableRow
} from '@heroui/react';

import KYCReviewModal from './_components/KYCReviewModal';
import RestaurantDetailsModal from './_components/RestaurantDetailsModal';
import StorePasswordModal from './_components/StorePasswordModal';

type PasswordAction = "change" | "reset";

const STATUS_COLOR_MAP: Record<string, ChipProps["color"]> = {
  active: "success",
  inactive: "danger",
  approved: "success",
  pending: "warning",
  rejected: "danger",
};

export default function StoresPage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortDescriptor, setSortDescriptor] = useState<SortDescriptor>({
    column: "created_at",
    direction: "descending",
  });

  const [filters, setFilters] = useState<RestaurantFilters>({
    search: "",
    isActive: "all",
    kycStatus: "all",
    onboardingComplete: "all",
  });

  const [selectedRestaurant, setSelectedRestaurant] =
    useState<Restaurant | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [kycModalOpen, setKycModalOpen] = useState(false);
  const [passwordModalOpen, setPasswordModalOpen] = useState(false);
  const [passwordAction, setPasswordAction] =
    useState<PasswordAction>("change");

  const fetchRestaurants = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: rowsPerPage.toString(),
        sortBy: (sortDescriptor.column as string) || "created_at",
        sortOrder: sortDescriptor.direction === "ascending" ? "asc" : "desc",
      });

      if (filters.search) params.append("search", filters.search);
      if (filters.isActive !== "all")
        params.append("filterActive", filters.isActive);
      if (filters.kycStatus !== "all")
        params.append("filterKyc", filters.kycStatus);
      if (filters.onboardingComplete !== "all")
        params.append("filterOnboarding", filters.onboardingComplete);

      const res = await fetch(`/api/admin/restaurants?${params}`);
      const data: PaginatedResponse<Restaurant> = await res.json();

      if (res.ok) {
        setRestaurants(data.data);
        setTotal(data.total);
      } else {
        toast.error("Failed to load restaurants");
      }
    } catch {
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, sortDescriptor, filters]);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      fetchRestaurants();
    }, 300);

    return () => clearTimeout(timer);
  }, [filters.search]);

  const handleToggleActive = async (
    restaurantId: string,
    currentIsActive: boolean,
  ) => {
    try {
      const action = currentIsActive ? "deactivate" : "activate";

      const res = await fetch(
        `/api/admin/restaurants/toggle?id=${restaurantId}&action=${action}`,
        { method: "POST" },
      );
      const result = await res.json();

      if (res.ok) {
        toast.success(result.message);
        fetchRestaurants();
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Failed to update restaurant");
    }
  };

  const handleKycApprove = async (restaurantId: string, note: string) => {
    try {
      const reviewerNote = note.trim();
      const res = await fetch(
        `/api/admin/restaurants/kyc-action?id=${restaurantId}&action=approved`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ note: reviewerNote }),
        },
      );
      const result = await res.json();

      if (res.ok) {
        toast.success(result.message);
        fetchRestaurants();
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Failed to approve KYC");
    }
  };

  const handleKycReject = async (restaurantId: string, note: string) => {
    try {
      const reviewerNote = note.trim();

      if (!reviewerNote) {
        toast.error("Reviewer note is required to reject KYC");
        return;
      }

      const res = await fetch(
        `/api/admin/restaurants/kyc-action?id=${restaurantId}&action=rejected`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ note: reviewerNote }),
        },
      );
      const result = await res.json();

      if (res.ok) {
        toast.success(result.message);
        fetchRestaurants();
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Failed to reject KYC");
    }
  };

  const handleViewDetails = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    setDetailsModalOpen(true);
  };

  const handleOpenKycModal = (restaurant: Restaurant) => {
    setSelectedRestaurant(restaurant);
    setKycModalOpen(true);
  };

  const handleOpenPasswordModal = (
    restaurant: Restaurant,
    action: PasswordAction,
  ) => {
    setSelectedRestaurant(restaurant);
    setPasswordAction(action);
    setPasswordModalOpen(true);
  };

  const handleStorePasswordAction = async (
    action: PasswordAction,
    password?: string,
  ) => {
    if (!selectedRestaurant) {
      throw new Error("No restaurant selected");
    }

    const res = await fetch(
      `/api/admin/restaurants/${selectedRestaurant.id}/password`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, password }),
      },
    );

    const result = await res.json();

    if (!res.ok) {
      const message = result?.error || "Failed to update password";
      toast.error(message);
      throw new Error(message);
    }

    toast.success(result?.message || "Password updated successfully");

    return {
      temporaryPassword: result?.temporaryPassword as string | undefined,
    };
  };

  const pages = Math.ceil(total / rowsPerPage);

  // Stats calculations
  const stats = useMemo(() => {
    return {
      total: total,
      active: restaurants.filter((r) => r.is_active).length,
      inactive: restaurants.filter((r) => !r.is_active).length,
      kycApproved: restaurants.filter((r) => r.kyc_status === "approved")
        .length,
      kycPending: restaurants.filter((r) => r.kyc_status === "pending").length,
      payoutVerified: restaurants.filter(
        (r) => r.paystack_subaccount_isverified,
      ).length,
    };
  }, [restaurants, total]);

  const renderCell = useCallback(
    (restaurant: Restaurant, columnKey: React.Key) => {
      switch (columnKey) {
        case "name":
          return (
            <div className="flex items-center gap-3">
              {restaurant.logo_url && (
                <img
                  src={restaurant.logo_url}
                  alt={restaurant.name}
                  className="w-10 h-10 rounded-lg object-cover"
                />
              )}
              <div className="flex flex-col">
                <p className="font-medium">{restaurant.name}</p>
                <p className="text-xs text-subtitle-text">
                  {restaurant.type || "Restaurant"}
                </p>
              </div>
            </div>
          );
        case "location":
          return (
            <div className="flex flex-col">
              <p className="text-sm">
                {[restaurant.city, restaurant.country]
                  .filter(Boolean)
                  .join(", ") || "N/A"}
              </p>
              {restaurant.state && (
                <p className="text-xs text-subtitle-text">{restaurant.state}</p>
              )}
            </div>
          );
        case "owner_email":
          return (
            <div className="flex flex-col">
              <p className="text-sm">{restaurant.owner_email || "N/A"}</p>
              {restaurant.owner_name && (
                <p className="text-xs text-subtitle-text">
                  {restaurant.owner_name}
                </p>
              )}
            </div>
          );
        case "is_active":
          return (
            <Chip
              color={
                restaurant.is_active
                  ? STATUS_COLOR_MAP.active
                  : STATUS_COLOR_MAP.inactive
              }
              size="sm"
              variant="flat"
              startContent={
                restaurant.is_active ? (
                  <CheckCircle2 size={14} />
                ) : (
                  <XCircle size={14} />
                )
              }>
              {restaurant.is_active ? "Active" : "Inactive"}
            </Chip>
          );
        case "kyc_status":
          const kycStatus = restaurant.kyc_status || "not_submitted";
          return (
            <Chip
              color={
                kycStatus === "approved"
                  ? STATUS_COLOR_MAP.approved
                  : kycStatus === "pending"
                    ? STATUS_COLOR_MAP.pending
                    : kycStatus === "rejected"
                      ? STATUS_COLOR_MAP.rejected
                      : "default"
              }
              size="sm"
              variant="flat"
              startContent={<Shield size={14} />}>
              {kycStatus === "not_submitted" ? "Not Submitted" : kycStatus}
            </Chip>
          );
        case "onboarding_complete":
          return (
            <Chip
              color={restaurant.onboarding_complete ? "success" : "default"}
              size="sm"
              variant="dot">
              {restaurant.onboarding_complete ? "Complete" : "Incomplete"}
            </Chip>
          );
        case "payout_verified":
          return (
            <Chip
              color={
                restaurant.paystack_subaccount_isverified
                  ? "success"
                  : "default"
              }
              size="sm"
              variant="dot"
              startContent={<CreditCard size={14} />}>
              {restaurant.paystack_subaccount_isverified
                ? "Verified"
                : "Unverified"}
            </Chip>
          );
        case "created_at":
          return (
            <p className="text-sm">
              {new Date(restaurant.created_at).toLocaleDateString()}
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
                <DropdownMenu aria-label="Restaurant actions">
                  <DropdownItem
                    key="view"
                    startContent={<Eye size={16} />}
                    onPress={() => handleViewDetails(restaurant)}>
                    View Details
                  </DropdownItem>
                  <DropdownItem
                    key="kyc"
                    startContent={<FileText size={16} />}
                    onPress={() => handleOpenKycModal(restaurant)}>
                    Review KYC
                  </DropdownItem>
                  <DropdownItem
                    key="toggle"
                    startContent={
                      restaurant.is_active ? (
                        <Pause size={16} />
                      ) : (
                        <Play size={16} />
                      )
                    }
                    color={restaurant.is_active ? "danger" : "success"}
                    className={restaurant.is_active ? "text-danger" : ""}
                    onPress={() =>
                      handleToggleActive(restaurant.id, restaurant.is_active)
                    }>
                    {restaurant.is_active ? "Deactivate" : "Activate"}
                  </DropdownItem>
                  {/* <DropdownItem
                    key="change-password"
                    startContent={<KeyRound size={16} />}
                    onPress={() => handleOpenPasswordModal(restaurant, "change")}
                  >
                    Change Password
                  </DropdownItem>
                  <DropdownItem
                    key="reset-password"
                    startContent={<RefreshCw size={16} />}
                    color="warning"
                    onPress={() => handleOpenPasswordModal(restaurant, "reset")}>
                    Reset Password
                  </DropdownItem> */}
                </DropdownMenu>
              </Dropdown>
            </div>
          );
        default:
          return null;
      }
    },
    [
      handleToggleActive,
      handleViewDetails,
      handleOpenKycModal,
      handleOpenPasswordModal,
    ],
  );

  const topContent = useMemo(() => {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex justify-between gap-3 items-end">
          <Input
            isClearable
            className="w-full sm:max-w-[44%]"
            placeholder="Search by name, city, or owner email..."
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
                  key="all-status"
                  onPress={() => setFilters({ ...filters, isActive: "all" })}>
                  All Restaurants
                </DropdownItem>
                <DropdownItem
                  key="active-only"
                  onPress={() =>
                    setFilters({ ...filters, isActive: "active" })
                  }>
                  Active Only
                </DropdownItem>
                <DropdownItem
                  key="inactive-only"
                  onPress={() =>
                    setFilters({ ...filters, isActive: "inactive" })
                  }>
                  Inactive Only
                </DropdownItem>
                <DropdownItem
                  key="kyc-approved"
                  onPress={() =>
                    setFilters({ ...filters, kycStatus: "approved" })
                  }>
                  KYC Approved
                </DropdownItem>
                <DropdownItem
                  key="kyc-pending"
                  onPress={() =>
                    setFilters({ ...filters, kycStatus: "pending" })
                  }>
                  KYC Pending
                </DropdownItem>
                <DropdownItem
                  key="onboarded"
                  onPress={() =>
                    setFilters({ ...filters, onboardingComplete: "complete" })
                  }>
                  Onboarded
                </DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-subtitle-text text-sm">
            Total {total} restaurants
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
          {restaurants.length > 0
            ? `${(page - 1) * rowsPerPage + 1}-${Math.min(
                page * rowsPerPage,
                total,
              )} of ${total}`
            : "No restaurants"}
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
  }, [page, pages, restaurants.length, rowsPerPage, total]);

  return (
    <div className="min-h-screen space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-body-text flex items-center gap-3">
            <div className="bg-gradient-to-br from-primary to-orange-600 p-3 rounded-2xl shadow-lg">
              <StoreIcon className="text-white" size={28} />
            </div>
            Restaurants Management
          </h1>
          <p className="text-subtitle-text mt-2">
            Manage restaurants, KYC verification, and activation status
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatsCard
          title="Total"
          value={stats.total}
          icon={StoreIcon}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
          loading={loading}
        />
        <StatsCard
          title="Active"
          value={stats.active}
          icon={CheckCircle2}
          color="bg-gradient-to-br from-green-500 to-green-600"
          loading={loading}
        />
        <StatsCard
          title="Inactive"
          value={stats.inactive}
          icon={XCircle}
          color="bg-gradient-to-br from-red-500 to-red-600"
          loading={loading}
        />
        <StatsCard
          title="KYC Approved"
          value={stats.kycApproved}
          icon={Shield}
          color="bg-gradient-to-br from-purple-500 to-purple-600"
          loading={loading}
        />
        <StatsCard
          title="KYC Pending"
          value={stats.kycPending}
          icon={FileText}
          color="bg-gradient-to-br from-orange-500 to-orange-600"
          loading={loading}
        />
        <StatsCard
          title="Payout Verified"
          value={stats.payoutVerified}
          icon={CreditCard}
          color="bg-gradient-to-br from-teal-500 to-teal-600"
          loading={loading}
        />
      </div>

      {/* Table */}
      <div className="p-5 bg-white rounded-2xl shadow-sm border border-gray-border">
        <Table
          aria-label="Restaurants table with pagination"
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
              RESTAURANT
            </TableColumn>
            <TableColumn key="location">LOCATION</TableColumn>
            <TableColumn key="owner_email">OWNER</TableColumn>
            <TableColumn key="is_active" allowsSorting>
              STATUS
            </TableColumn>
            <TableColumn key="kyc_status" allowsSorting>
              KYC
            </TableColumn>
            <TableColumn key="onboarding_complete" allowsSorting>
              ONBOARDING
            </TableColumn>
            <TableColumn key="payout_verified">PAYOUT</TableColumn>
            <TableColumn key="created_at" allowsSorting>
              CREATED
            </TableColumn>
            <TableColumn key="actions">ACTIONS</TableColumn>
          </TableHeader>
          <TableBody
            items={restaurants}
            isLoading={loading}
            loadingContent={<Spinner label="Loading restaurants..." />}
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
      <RestaurantDetailsModal
        restaurant={selectedRestaurant}
        isOpen={detailsModalOpen}
        onClose={() => setDetailsModalOpen(false)}
        onToggleActive={handleToggleActive}
        onOpenKycModal={handleOpenKycModal}
      />

      <KYCReviewModal
        restaurant={selectedRestaurant}
        isOpen={kycModalOpen}
        onClose={() => setKycModalOpen(false)}
        onApprove={handleKycApprove}
        onReject={handleKycReject}
      />

      <StorePasswordModal
        restaurant={selectedRestaurant}
        isOpen={passwordModalOpen}
        onClose={() => setPasswordModalOpen(false)}
        initialAction={passwordAction}
        onSubmit={handleStorePasswordAction}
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
}

function StatsCard({
  title,
  value,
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
          <Skeleton className="h-8 w-16 rounded-lg" />
        ) : (
          <p className="text-3xl font-bold text-body-text">{value}</p>
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <StoreIcon className="text-gray-400 mb-4" size={64} />
      <h3 className="text-xl font-semibold text-body-text mb-2">
        No restaurants found
      </h3>
      <p className="text-subtitle-text text-sm">
        Try adjusting your search or filter criteria
      </p>
    </div>
  );
}
