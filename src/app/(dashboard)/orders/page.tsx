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
  Button,
  Chip,
  Spinner,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Input,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Skeleton,
  Avatar,
  Divider,
  Card,
  CardBody,
} from "@heroui/react";
import {
  ShoppingBag,
  Clock,
  ChefHat,
  Truck,
  CheckCircle2,
  XCircle,
  MoreVertical,
  Search,
  Filter as FilterIcon,
  Mail,
  Phone,
  MapPin,
  Calendar,
  CreditCard,
  Copy,
  Eye,
  Package,
  User,
  Store,
  FileText,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";
import {
  Order,
  OrderItem,
  OrderStatus,
  OrderStats,
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_COLORS,
  PAYMENT_STATUS_LABELS,
  PaymentStatus,
} from "@/types/orders";

const STATUS_ICONS: Record<OrderStatus, React.ElementType> = {
  pending: Clock,
  confirmed: CheckCircle2,
  preparing: ChefHat,
  // ready_for_pickup: Package,
  out_for_delivery: Truck,
  delivered: CheckCircle2,
  cancelled: XCircle,
  rejected: XCircle,
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [paymentFilter, setPaymentFilter] = useState<"all" | PaymentStatus>(
    "all",
  );
  const [dateFilter, setDateFilter] = useState<
    "all" | "today" | "week" | "month"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewOrder, setViewOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [stats, setStats] = useState<OrderStats>({
    total: 0,
    pending: 0,
    confirmed: 0,
    preparing: 0,
    outForDelivery: 0,
    delivered: 0,
    cancelled: 0,
  });

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: rowsPerPage.toString(),
        status: statusFilter,
        paymentStatus: paymentFilter,
        dateRange: dateFilter,
        search: searchQuery,
      });

      const res = await fetch(`/api/admin/orders?${params}`);
      const result = await res.json();

      if (res.ok) {
        setOrders(result.data);
        setTotalPages(result.totalPages);
        setTotalOrders(result.total);
      } else {
        toast.error(result.error || "Failed to fetch orders");
      }
    } catch (err) {
      console.error("Failed to fetch orders", err);
      toast.error("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  }, [page, rowsPerPage, statusFilter, paymentFilter, dateFilter, searchQuery]);

  const fetchStats = useCallback(async () => {
    try {
      // Fetch all orders to calculate stats
      const res = await fetch("/api/admin/orders?limit=10000");
      const result = await res.json();

      if (res.ok) {
        const allOrders: Order[] = result.data;
        setStats({
          total: allOrders.length,
          pending: allOrders.filter((o) => o.status === "pending").length,
          confirmed: allOrders.filter((o) => o.status === "confirmed").length,
          preparing: allOrders.filter((o) => o.status === "preparing").length,
          outForDelivery: allOrders.filter(
            (o) => o.status === "out_for_delivery",
          ).length,
          delivered: allOrders.filter((o) => o.status === "delivered").length,
          cancelled: allOrders.filter((o) => o.status === "cancelled").length,
        });
      }
    } catch (err) {
      console.error("Failed to fetch stats", err);
    }
  }, []);

  const fetchOrderItems = async (orderId: string) => {
    setLoadingItems(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}/items`);
      const data = await res.json();
      if (res.ok) {
        setOrderItems(data);
      } else {
        toast.error("Failed to fetch order items");
      }
    } catch (err) {
      console.error("Failed to fetch order items", err);
      toast.error("Failed to fetch order items");
    } finally {
      setLoadingItems(false);
    }
  };

  const handleStatusUpdate = async (
    orderId: string,
    newStatus: OrderStatus,
  ) => {
    setUpdatingStatus(true);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const result = await res.json();

      if (res.ok) {
        toast.success("Order status updated successfully");
        fetchOrders();
        fetchStats();
        if (viewOrder?.id === orderId) {
          setViewOrder((prev) =>
            prev ? { ...prev, status: newStatus } : null,
          );
        }
      } else {
        toast.error(result.error || "Failed to update status");
      }
    } catch (err) {
      console.error("Failed to update status", err);
      toast.error("Failed to update order status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    if (viewOrder) {
      fetchOrderItems(viewOrder.id);
    }
  }, [viewOrder]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(amount);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-NG", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getShortId = (id: string) => id.slice(0, 8).toUpperCase();

  const getNextStatuses = (currentStatus: OrderStatus): OrderStatus[] => {
    const transitions: Record<OrderStatus, OrderStatus[]> = {
      pending: ["confirmed", "cancelled"],
      confirmed: ["preparing", "cancelled"],
      preparing: ["out_for_delivery", "cancelled"],
      // ready_for_pickup: ["out_for_delivery", "cancelled"],
      out_for_delivery: ["delivered", "cancelled"],
      delivered: [],
      cancelled: [],
      rejected: [],
    };
    return transitions[currentStatus];
  };

  const renderCell = useCallback(
    (order: Order, columnKey: React.Key) => {
      const StatusIcon = STATUS_ICONS[order.status];

      switch (columnKey) {
        case "order_id":
          return (
            <div className="flex items-center gap-2">
              <code className="text-sm font-mono bg-gray-100 px-2 py-1 rounded">
                #{getShortId(order.id)}
              </code>
              <Button
                isIconOnly
                size="sm"
                variant="light"
                onPress={() => {
                  navigator.clipboard.writeText(order.id);
                  toast.success("Order ID copied!");
                }}>
                <Copy size={14} />
              </Button>
            </div>
          );
        case "customer":
          return (
            <div className="flex flex-col">
              <p className="font-medium">
                {order.user?.first_name || ""} {order.user?.last_name || ""}
              </p>
              <div className="flex items-center gap-1 text-xs text-subtitle-text mt-1">
                <Mail size={12} />
                <span>{order.user?.email || "N/A"}</span>
              </div>
            </div>
          );
        case "restaurant":
          return (
            <div className="flex items-center gap-3">
              <Avatar
                src={order.restaurant?.logo_url || undefined}
                name={order.restaurant?.name || "R"}
                size="sm"
                className="bg-primary/10"
              />
              <span className="font-medium">
                {order.restaurant?.name || "N/A"}
              </span>
            </div>
          );
        case "status":
          return (
            <Chip
              color={ORDER_STATUS_COLORS[order.status]}
              size="sm"
              variant="flat"
              startContent={<StatusIcon size={14} />}
              className="capitalize">
              {ORDER_STATUS_LABELS[order.status]}
            </Chip>
          );
        case "payment":
          return (
            <div className="flex flex-col gap-1">
              <Chip
                color={PAYMENT_STATUS_COLORS[order.payment_status]}
                size="sm"
                variant="flat"
                className="capitalize">
                {PAYMENT_STATUS_LABELS[order.payment_status]}
              </Chip>
              {order.payment_method && (
                <span className="text-xs text-subtitle-text capitalize">
                  {order.payment_method.replace("_", " ")}
                </span>
              )}
            </div>
          );
        case "total":
          return (
            <div className="flex flex-col">
              <span className="font-semibold">
                {formatCurrency(order.total_amount)}
              </span>
              {order.discount_amount > 0 && (
                <span className="text-xs text-success">
                  -{formatCurrency(order.discount_amount)} discount
                </span>
              )}
            </div>
          );
        case "date":
          return (
            <div className="flex flex-col">
              <span className="text-sm">{formatDate(order.created_at)}</span>
              {order.is_peak_hours && (
                <Chip size="sm" variant="flat" color="warning" className="mt-1">
                  Peak Hours
                </Chip>
              )}
            </div>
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
                <DropdownMenu aria-label="Order actions">
                  {[
                    <DropdownItem
                      key="view"
                      startContent={<Eye size={16} />}
                      onPress={() => setViewOrder(order)}>
                      View Details
                    </DropdownItem>,
                    ...getNextStatuses(order.status).map((nextStatus) => (
                      <DropdownItem
                        key={nextStatus}
                        startContent={
                          nextStatus === "cancelled" ? (
                            <XCircle size={16} />
                          ) : (
                            <RefreshCw size={16} />
                          )
                        }
                        color={
                          nextStatus === "cancelled" ? "danger" : "default"
                        }
                        className={
                          nextStatus === "cancelled" ? "text-danger" : ""
                        }
                        onPress={() =>
                          handleStatusUpdate(order.id, nextStatus)
                        }>
                        Mark as {ORDER_STATUS_LABELS[nextStatus]}
                      </DropdownItem>
                    )),
                  ]}
                </DropdownMenu>
              </Dropdown>
            </div>
          );
        default:
          return null;
      }
    },
    [handleStatusUpdate],
  );

  const topContent = useMemo(() => {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row justify-between gap-3 items-start sm:items-end">
          <Input
            isClearable
            className="w-full sm:max-w-[300px]"
            placeholder="Search orders..."
            startContent={<Search size={18} />}
            value={searchQuery}
            onClear={() => setSearchQuery("")}
            onValueChange={(value) => {
              setSearchQuery(value);
              setPage(1);
            }}
          />
          <div className="flex flex-wrap gap-2">
            <Dropdown>
              <DropdownTrigger>
                <Button
                  variant="flat"
                  startContent={<FilterIcon size={18} />}
                  className="bg-gray-bg">
                  Status:{" "}
                  {statusFilter === "all"
                    ? "All"
                    : ORDER_STATUS_LABELS[statusFilter]}
                </Button>
              </DropdownTrigger>
              <DropdownMenu
                disallowEmptySelection
                aria-label="Status filter"
                selectedKeys={[statusFilter]}
                selectionMode="single"
                onSelectionChange={(keys) => {
                  const selected = Array.from(keys)[0] as typeof statusFilter;
                  setStatusFilter(selected);
                  setPage(1);
                }}>
                <DropdownItem key="all">All Statuses</DropdownItem>
                <DropdownItem key="pending">Pending</DropdownItem>
                <DropdownItem key="confirmed">Confirmed</DropdownItem>
                <DropdownItem key="preparing">Preparing</DropdownItem>
                <DropdownItem key="ready_for_pickup">
                  Ready for Pickup
                </DropdownItem>
                <DropdownItem key="out_for_delivery">
                  Out for Delivery
                </DropdownItem>
                <DropdownItem key="delivered">Delivered</DropdownItem>
                <DropdownItem key="cancelled">Cancelled</DropdownItem>
              </DropdownMenu>
            </Dropdown>

            <Dropdown>
              <DropdownTrigger>
                <Button
                  variant="flat"
                  startContent={<CreditCard size={18} />}
                  className="bg-gray-bg">
                  Payment:{" "}
                  {paymentFilter === "all"
                    ? "All"
                    : PAYMENT_STATUS_LABELS[paymentFilter]}
                </Button>
              </DropdownTrigger>
              <DropdownMenu
                disallowEmptySelection
                aria-label="Payment filter"
                selectedKeys={[paymentFilter]}
                selectionMode="single"
                onSelectionChange={(keys) => {
                  const selected = Array.from(keys)[0] as typeof paymentFilter;
                  setPaymentFilter(selected);
                  setPage(1);
                }}>
                <DropdownItem key="all">All</DropdownItem>
                <DropdownItem key="pending">Pending</DropdownItem>
                <DropdownItem key="paid">Paid</DropdownItem>
                <DropdownItem key="failed">Failed</DropdownItem>
                <DropdownItem key="refunded">Refunded</DropdownItem>
              </DropdownMenu>
            </Dropdown>

            <Dropdown>
              <DropdownTrigger>
                <Button
                  variant="flat"
                  startContent={<Calendar size={18} />}
                  className="bg-gray-bg">
                  Date: {dateFilter === "all" ? "All Time" : dateFilter}
                </Button>
              </DropdownTrigger>
              <DropdownMenu
                disallowEmptySelection
                aria-label="Date filter"
                selectedKeys={[dateFilter]}
                selectionMode="single"
                onSelectionChange={(keys) => {
                  const selected = Array.from(keys)[0] as typeof dateFilter;
                  setDateFilter(selected);
                  setPage(1);
                }}>
                <DropdownItem key="all">All Time</DropdownItem>
                <DropdownItem key="today">Today</DropdownItem>
                <DropdownItem key="week">This Week</DropdownItem>
                <DropdownItem key="month">This Month</DropdownItem>
              </DropdownMenu>
            </Dropdown>
          </div>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-subtitle-text text-sm">
            Total {totalOrders} orders
          </span>
          <label className="flex items-center text-subtitle-text text-sm">
            Rows per page:
            <select
              className="bg-transparent outline-none text-subtitle-text text-sm ml-2"
              value={rowsPerPage}
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setPage(1);
              }}>
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
            </select>
          </label>
        </div>
      </div>
    );
  }, [
    searchQuery,
    statusFilter,
    paymentFilter,
    dateFilter,
    totalOrders,
    rowsPerPage,
  ]);

  const bottomContent = useMemo(() => {
    return (
      <div className="py-2 px-2 flex justify-between items-center">
        <span className="w-[30%] text-sm text-subtitle-text">
          {orders.length > 0
            ? `${(page - 1) * rowsPerPage + 1}-${Math.min(
                page * rowsPerPage,
                totalOrders,
              )} of ${totalOrders}`
            : "No orders"}
        </span>
        <Pagination
          isCompact
          showControls
          showShadow
          color="primary"
          page={page}
          total={totalPages || 1}
          onChange={setPage}
        />
        <div className="hidden sm:flex w-[30%] justify-end gap-2" />
      </div>
    );
  }, [page, totalPages, orders.length, rowsPerPage, totalOrders]);

  return (
    <div className="min-h-screen space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-body-text flex items-center gap-3">
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-3 rounded-2xl shadow-lg">
              <ShoppingBag className="text-white" size={28} />
            </div>
            Orders Management
          </h1>
          <p className="text-subtitle-text mt-2">
            View and manage all customer orders
          </p>
        </div>
        <Button
          color="primary"
          variant="flat"
          startContent={<RefreshCw size={18} />}
          onPress={() => {
            fetchOrders();
            fetchStats();
          }}>
          Refresh
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
        <StatsCard
          title="Total"
          value={stats.total}
          icon={ShoppingBag}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
          loading={loading}
        />
        <StatsCard
          title="Pending"
          value={stats.pending}
          icon={Clock}
          color="bg-gradient-to-br from-yellow-500 to-yellow-600"
          loading={loading}
        />
        <StatsCard
          title="Confirmed"
          value={stats.confirmed}
          icon={CheckCircle2}
          color="bg-gradient-to-br from-cyan-500 to-cyan-600"
          loading={loading}
        />
        <StatsCard
          title="Preparing"
          value={stats.preparing}
          icon={ChefHat}
          color="bg-gradient-to-br from-purple-500 to-purple-600"
          loading={loading}
        />
        <StatsCard
          title="Out for Delivery"
          value={stats.outForDelivery}
          icon={Truck}
          color="bg-gradient-to-br from-indigo-500 to-indigo-600"
          loading={loading}
        />
        <StatsCard
          title="Delivered"
          value={stats.delivered}
          icon={CheckCircle2}
          color="bg-gradient-to-br from-green-500 to-green-600"
          loading={loading}
        />
        <StatsCard
          title="Cancelled"
          value={stats.cancelled}
          icon={XCircle}
          color="bg-gradient-to-br from-red-500 to-red-600"
          loading={loading}
        />
      </div>

      {/* Table */}
      <div className="p-5 bg-white rounded-2xl shadow-sm border border-gray-border">
        <Table
          aria-label="Orders table with pagination"
          isHeaderSticky
          bottomContent={bottomContent}
          bottomContentPlacement="outside"
          topContent={topContent}
          topContentPlacement="outside"
          classNames={{
            wrapper: "min-h-[400px]",
          }}>
          <TableHeader>
            <TableColumn key="order_id">ORDER ID</TableColumn>
            <TableColumn key="customer">CUSTOMER</TableColumn>
            <TableColumn key="restaurant">RESTAURANT</TableColumn>
            <TableColumn key="status">STATUS</TableColumn>
            <TableColumn key="payment">PAYMENT</TableColumn>
            <TableColumn key="total">TOTAL</TableColumn>
            <TableColumn key="date">DATE</TableColumn>
            <TableColumn key="actions">ACTIONS</TableColumn>
          </TableHeader>
          <TableBody
            items={orders}
            isLoading={loading}
            loadingContent={<Spinner label="Loading orders..." />}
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

      {/* Order Detail Modal */}
      {viewOrder && (
        <Modal
          size="4xl"
          isOpen={!!viewOrder}
          onClose={() => {
            setViewOrder(null);
            setOrderItems([]);
          }}
          scrollBehavior="inside">
          <ModalContent>
            {(onClose) => (
              <>
                <ModalHeader className="flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="text-xl font-bold">
                        Order #{getShortId(viewOrder.id)}
                      </span>
                      <Chip
                        color={ORDER_STATUS_COLORS[viewOrder.status]}
                        variant="flat"
                        startContent={(() => {
                          const Icon = STATUS_ICONS[viewOrder.status];
                          return <Icon size={14} />;
                        })()}>
                        {ORDER_STATUS_LABELS[viewOrder.status]}
                      </Chip>
                    </div>
                  </div>
                  <span className="text-sm font-normal text-subtitle-text">
                    Placed on {formatDate(viewOrder.created_at)}
                  </span>
                </ModalHeader>
                <ModalBody>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Customer Info */}
                    <Card>
                      <CardBody className="gap-3">
                        <div className="flex items-center gap-2 text-lg font-semibold">
                          <User size={20} className="text-primary" />
                          Customer Info
                        </div>
                        <Divider />
                        <div className="space-y-2">
                          <p className="font-medium">
                            {viewOrder.user?.first_name}{" "}
                            {viewOrder.user?.last_name}
                          </p>
                          <div className="flex items-center gap-2 text-sm text-subtitle-text">
                            <Mail size={14} />
                            <a
                              href={`mailto:${viewOrder.user?.email}`}
                              className="text-primary hover:underline">
                              {viewOrder.user?.email}
                            </a>
                          </div>
                          {viewOrder.user?.phone_number && (
                            <div className="flex items-center gap-2 text-sm text-subtitle-text">
                              <Phone size={14} />
                              <a
                                href={`tel:${viewOrder.user?.phone_number}`}
                                className="text-primary hover:underline">
                                {viewOrder.user?.phone_number}
                              </a>
                            </div>
                          )}
                        </div>
                      </CardBody>
                    </Card>

                    {/* Restaurant Info */}
                    <Card>
                      <CardBody className="gap-3">
                        <div className="flex items-center gap-2 text-lg font-semibold">
                          <Store size={20} className="text-primary" />
                          Restaurant Info
                        </div>
                        <Divider />
                        <div className="flex items-center gap-3">
                          <Avatar
                            src={viewOrder.restaurant?.logo_url || undefined}
                            name={viewOrder.restaurant?.name || "R"}
                            size="lg"
                            className="bg-primary/10"
                          />
                          <div>
                            <p className="font-medium">
                              {viewOrder.restaurant?.name}
                            </p>
                            {viewOrder.restaurant?.phone_number && (
                              <div className="flex items-center gap-2 text-sm text-subtitle-text">
                                <Phone size={14} />
                                <span>
                                  {viewOrder.restaurant?.phone_number}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      </CardBody>
                    </Card>

                    {/* Delivery Address */}
                    <Card>
                      <CardBody className="gap-3">
                        <div className="flex items-center gap-2 text-lg font-semibold">
                          <MapPin size={20} className="text-primary" />
                          Delivery Address
                        </div>
                        <Divider />
                        <div className="space-y-1">
                          <p className="font-medium">
                            {viewOrder.address?.house_number
                              ? `${viewOrder.address.house_number}, `
                              : ""}
                            {viewOrder.address?.street}
                          </p>
                          <p className="text-sm text-subtitle-text">
                            {viewOrder.address?.city},{" "}
                            {viewOrder.address?.state}
                          </p>
                          {viewOrder.address?.postal_code && (
                            <p className="text-sm text-subtitle-text">
                              {viewOrder.address.postal_code}
                            </p>
                          )}
                        </div>
                      </CardBody>
                    </Card>

                    {/* Payment Info */}
                    <Card>
                      <CardBody className="gap-3">
                        <div className="flex items-center gap-2 text-lg font-semibold">
                          <CreditCard size={20} className="text-primary" />
                          Payment Info
                        </div>
                        <Divider />
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-subtitle-text">Status</span>
                            <Chip
                              color={
                                PAYMENT_STATUS_COLORS[viewOrder.payment_status]
                              }
                              size="sm"
                              variant="flat">
                              {PAYMENT_STATUS_LABELS[viewOrder.payment_status]}
                            </Chip>
                          </div>
                          {viewOrder.payment_method && (
                            <div className="flex justify-between">
                              <span className="text-subtitle-text">Method</span>
                              <span className="capitalize">
                                {viewOrder.payment_method.replace("_", " ")}
                              </span>
                            </div>
                          )}
                          {viewOrder.payment_reference && (
                            <div className="flex justify-between">
                              <span className="text-subtitle-text">
                                Reference
                              </span>
                              <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                                {viewOrder.payment_reference}
                              </code>
                            </div>
                          )}
                        </div>
                      </CardBody>
                    </Card>
                  </div>

                  {/* Order Items */}
                  <Card className="mt-4">
                    <CardBody className="gap-3">
                      <div className="flex items-center gap-2 text-lg font-semibold">
                        <Package size={20} className="text-primary" />
                        Order Items
                      </div>
                      <Divider />
                      {loadingItems ? (
                        <div className="flex justify-center py-8">
                          <Spinner label="Loading items..." />
                        </div>
                      ) : orderItems.length === 0 ? (
                        <p className="text-center text-subtitle-text py-4">
                          No items found
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {orderItems.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center gap-3">
                                <Avatar
                                  src={item.menu_item?.image_url || undefined}
                                  name={item.menu_item?.name || "I"}
                                  size="md"
                                  className="bg-primary/10"
                                />
                                <div>
                                  <p className="font-medium">
                                    {item.menu_item?.name || "Item"}
                                  </p>
                                  <p className="text-sm text-subtitle-text">
                                    {formatCurrency(item.unit_price)} ×{" "}
                                    {item.quantity}
                                  </p>
                                  {item.special_requests && (
                                    <p className="text-xs text-warning mt-1">
                                      Note: {item.special_requests}
                                    </p>
                                  )}
                                </div>
                              </div>
                              <span className="font-semibold">
                                {formatCurrency(item.total_price)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardBody>
                  </Card>

                  {/* Order Summary */}
                  <Card className="mt-4">
                    <CardBody className="gap-3">
                      <div className="flex items-center gap-2 text-lg font-semibold">
                        <FileText size={20} className="text-primary" />
                        Order Summary
                      </div>
                      <Divider />
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-subtitle-text">Subtotal</span>
                          <span>
                            {formatCurrency(
                              viewOrder.total_amount -
                                viewOrder.delivery_fee -
                                viewOrder.service_charge +
                                viewOrder.discount_amount,
                            )}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-subtitle-text">
                            Delivery Fee
                          </span>
                          <span>{formatCurrency(viewOrder.delivery_fee)}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-subtitle-text">
                            Service Charge
                          </span>
                          <span>
                            {formatCurrency(viewOrder.service_charge)}
                          </span>
                        </div>
                        {viewOrder.discount_amount > 0 && (
                          <div className="flex justify-between text-sm text-success">
                            <span>Discount</span>
                            <span>
                              -{formatCurrency(viewOrder.discount_amount)}
                            </span>
                          </div>
                        )}
                        {viewOrder.promo_code_used && (
                          <div className="flex justify-between text-sm">
                            <span className="text-subtitle-text">
                              Promo Code
                            </span>
                            <Chip size="sm" variant="flat" color="success">
                              {viewOrder.promo_code_used}
                            </Chip>
                          </div>
                        )}
                        <Divider />
                        <div className="flex justify-between font-semibold text-lg">
                          <span>Total</span>
                          <span>{formatCurrency(viewOrder.total_amount)}</span>
                        </div>
                      </div>
                    </CardBody>
                  </Card>

                  {/* Special Instructions */}
                  {viewOrder.special_instructions && (
                    <Card className="mt-4">
                      <CardBody className="gap-3">
                        <div className="flex items-center gap-2 text-lg font-semibold">
                          <FileText size={20} className="text-primary" />
                          Special Instructions
                        </div>
                        <Divider />
                        <p className="text-sm whitespace-pre-wrap bg-yellow-50 p-3 rounded-lg border border-yellow-200">
                          {viewOrder.special_instructions}
                        </p>
                      </CardBody>
                    </Card>
                  )}
                </ModalBody>
                <ModalFooter>
                  <Button variant="light" onPress={onClose}>
                    Close
                  </Button>
                  {getNextStatuses(viewOrder.status).length > 0 && (
                    <Dropdown>
                      <DropdownTrigger>
                        <Button
                          color="primary"
                          isLoading={updatingStatus}
                          startContent={<RefreshCw size={18} />}>
                          Update Status
                        </Button>
                      </DropdownTrigger>
                      <DropdownMenu aria-label="Update status">
                        {getNextStatuses(viewOrder.status).map((nextStatus) => (
                          <DropdownItem
                            key={nextStatus}
                            color={
                              nextStatus === "cancelled" ? "danger" : "default"
                            }
                            className={
                              nextStatus === "cancelled" ? "text-danger" : ""
                            }
                            onPress={() =>
                              handleStatusUpdate(viewOrder.id, nextStatus)
                            }>
                            Mark as {ORDER_STATUS_LABELS[nextStatus]}
                          </DropdownItem>
                        ))}
                      </DropdownMenu>
                    </Dropdown>
                  )}
                </ModalFooter>
              </>
            )}
          </ModalContent>
        </Modal>
      )}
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
    <div className="bg-white rounded-2xl shadow-sm border border-gray-border p-4 hover:shadow-md transition-all duration-300 group">
      <div className="flex items-start justify-between mb-2">
        <div
          className={`${color} p-2 rounded-xl shadow-lg group-hover:scale-110 transition-transform duration-300`}>
          <Icon className="text-white" size={20} />
        </div>
      </div>
      <div>
        <p className="text-subtitle-text text-xs font-medium mb-1">{title}</p>
        {loading ? (
          <Skeleton className="h-7 w-12 rounded-lg" />
        ) : (
          <p className="text-2xl font-bold text-body-text">{value}</p>
        )}
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-12">
      <ShoppingBag className="text-gray-400 mb-4" size={64} />
      <h3 className="text-xl font-semibold text-body-text mb-2">
        No orders found
      </h3>
      <p className="text-subtitle-text text-sm">
        Try adjusting your search or filter criteria
      </p>
    </div>
  );
}
