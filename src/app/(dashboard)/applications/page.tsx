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
  ChipProps,
} from "@heroui/react";
import {
  FileText,
  CheckCircle2,
  XCircle,
  Clock,
  Copy,
  MoreVertical,
  Search,
  Filter as FilterIcon,
  Mail,
  Phone,
} from "lucide-react";
import { toast } from "sonner";

interface IApplication {
  id: string;
  created_at: string;
  full_name: string;
  business_name: string;
  email: string;
  phone_number: string;
  is_registered: boolean;
  business_address: string;
  cuisine_type: string;
  store_description: string;
  status: "pending" | "accepted" | "rejected";
  signup_code?: string;
}

const STATUS_COLOR_MAP: Record<string, ChipProps["color"]> = {
  pending: "warning",
  accepted: "success",
  rejected: "danger",
};

export default function StoreApplicationsPage() {
  const [applications, setApplications] = useState<IApplication[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [filter, setFilter] = useState<
    "all" | "pending" | "accepted" | "rejected"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewApplication, setViewApplication] = useState<IApplication | null>(
    null
  );
  const [confirmDialog, setConfirmDialog] = useState<{
    application: IApplication;
    action: "accept" | "reject";
  } | null>(null);

  const fetchApplications = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/store-applications");
      const data = await res.json();
      setApplications(data);
    } catch (err) {
      console.error("Failed to fetch applications", err);
      toast.error("Failed to fetch applications");
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id: string, action: string) => {
    setConfirmDialog(null);
    try {
      const res = await fetch(`/api/store-applications/${action}?id=${id}`, {
        method: "POST",
      });
      const result = await res.json();
      if (res.ok) {
        toast.success(result.message);
        fetchApplications();
      } else {
        toast.error(result.error || "Action failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const filteredApps = useMemo(() => {
    return applications.filter((app) => {
      const matchesStatus = filter === "all" || app.status === filter;
      const matchesSearch =
        !searchQuery ||
        app.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.business_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        app.email.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [applications, filter, searchQuery]);

  const pages = Math.ceil(filteredApps.length / rowsPerPage);
  const paginatedApps = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredApps.slice(start, start + rowsPerPage);
  }, [filteredApps, page, rowsPerPage]);

  // Stats
  const stats = useMemo(() => {
    return {
      total: applications.length,
      pending: applications.filter((a) => a.status === "pending").length,
      accepted: applications.filter((a) => a.status === "accepted").length,
      rejected: applications.filter((a) => a.status === "rejected").length,
    };
  }, [applications]);

  const renderCell = useCallback((app: IApplication, columnKey: React.Key) => {
    switch (columnKey) {
      case "applicant":
        return (
          <div className="flex flex-col">
            <p className="font-medium">{app.full_name}</p>
            <div className="flex items-center gap-1 text-xs text-subtitle-text mt-1">
              <Mail size={12} />
              <span>{app.email}</span>
            </div>
          </div>
        );
      case "business":
        return (
          <div className="flex flex-col">
            <p className="font-medium">{app.business_name}</p>
            <div className="flex items-center gap-1 text-xs text-subtitle-text mt-1">
              <Phone size={12} />
              <span>{app.phone_number}</span>
            </div>
          </div>
        );
      case "status":
        return (
          <Chip
            color={STATUS_COLOR_MAP[app.status]}
            size="sm"
            variant="flat"
            startContent={
              app.status === "pending" ? (
                <Clock size={14} />
              ) : app.status === "accepted" ? (
                <CheckCircle2 size={14} />
              ) : (
                <XCircle size={14} />
              )
            }
            className="capitalize">
            {app.status}
          </Chip>
        );
      case "signup_code":
        return app.signup_code ? (
          <div className="flex items-center gap-2">
            <code className="text-sm font-mono bg-gray-bg px-2 py-1 rounded">
              {app.signup_code}
            </code>
            <Button
              isIconOnly
              size="sm"
              variant="light"
              onPress={() => {
                navigator.clipboard.writeText(app.signup_code!);
                toast.success("Code copied!");
              }}>
              <Copy size={16} />
            </Button>
          </div>
        ) : (
          <span className="text-subtitle-text">-</span>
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
              <DropdownMenu aria-label="Application actions">
                <DropdownItem
                  key="view"
                  startContent={<FileText size={16} />}
                  onPress={() => setViewApplication(app)}>
                  View Details
                </DropdownItem>
                {app.status === "pending" ? (
                  <DropdownItem
                    key="accept"
                    startContent={<CheckCircle2 size={16} />}
                    color="success"
                    onPress={() =>
                      setConfirmDialog({ application: app, action: "accept" })
                    }>
                    Accept Application
                  </DropdownItem>
                ) : null}
                {app.status === "pending" ? (
                  <DropdownItem
                    key="reject"
                    startContent={<XCircle size={16} />}
                    color="danger"
                    className="text-danger"
                    onPress={() =>
                      setConfirmDialog({ application: app, action: "reject" })
                    }>
                    Reject Application
                  </DropdownItem>
                ) : null}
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
            placeholder="Search by name, business, or email..."
            startContent={<Search size={18} />}
            value={searchQuery}
            onClear={() => setSearchQuery("")}
            onValueChange={setSearchQuery}
          />
          <Dropdown>
            <DropdownTrigger>
              <Button
                variant="flat"
                startContent={<FilterIcon size={18} />}
                className="bg-gray-bg">
                Filter: {filter === "all" ? "All" : filter}
              </Button>
            </DropdownTrigger>
            <DropdownMenu
              disallowEmptySelection
              aria-label="Filter options"
              selectedKeys={[filter]}
              selectionMode="single"
              onSelectionChange={(keys) => {
                const selected = Array.from(keys)[0] as typeof filter;
                setFilter(selected);
                setPage(1);
              }}>
              <DropdownItem key="all">All Applications</DropdownItem>
              <DropdownItem key="pending">Pending</DropdownItem>
              <DropdownItem key="accepted">Accepted</DropdownItem>
              <DropdownItem key="rejected">Rejected</DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-subtitle-text text-sm">
            Total {filteredApps.length} applications
          </span>
          <label className="flex items-center text-subtitle-text text-sm">
            Rows per page:
            <select
              className="bg-transparent outline-none text-subtitle-text text-sm ml-2"
              onChange={(e) => {
                setRowsPerPage(Number(e.target.value));
                setPage(1);
              }}>
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="25">25</option>
            </select>
          </label>
        </div>
      </div>
    );
  }, [searchQuery, filter, filteredApps.length]);

  const bottomContent = useMemo(() => {
    return (
      <div className="py-2 px-2 flex justify-between items-center">
        <span className="w-[30%] text-sm text-subtitle-text">
          {paginatedApps.length > 0
            ? `${(page - 1) * rowsPerPage + 1}-${Math.min(
                page * rowsPerPage,
                filteredApps.length
              )} of ${filteredApps.length}`
            : "No applications"}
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
  }, [page, pages, paginatedApps.length, rowsPerPage, filteredApps.length]);

  return (
    <div className="min-h-screen space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-body-text flex items-center gap-3">
            <div className="bg-gradient-to-br from-teal-500 to-teal-600 p-3 rounded-2xl shadow-lg">
              <FileText className="text-white" size={28} />
            </div>
            Store Applications
          </h1>
          <p className="text-subtitle-text mt-2">
            Review and manage restaurant applications
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total"
          value={stats.total}
          icon={FileText}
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
          title="Accepted"
          value={stats.accepted}
          icon={CheckCircle2}
          color="bg-gradient-to-br from-green-500 to-green-600"
          loading={loading}
        />
        <StatsCard
          title="Rejected"
          value={stats.rejected}
          icon={XCircle}
          color="bg-gradient-to-br from-red-500 to-red-600"
          loading={loading}
        />
      </div>

      {/* Table */}
      <div className="p-5 bg-white rounded-2xl shadow-sm border border-gray-border">
        <Table
          aria-label="Applications table with pagination"
          isHeaderSticky
          bottomContent={bottomContent}
          bottomContentPlacement="outside"
          topContent={topContent}
          topContentPlacement="outside"
          classNames={{
            wrapper: "min-h-[400px]",
          }}>
          <TableHeader>
            <TableColumn key="applicant">APPLICANT</TableColumn>
            <TableColumn key="business">BUSINESS</TableColumn>
            <TableColumn key="status">STATUS</TableColumn>
            <TableColumn key="signup_code">SIGNUP CODE</TableColumn>
            <TableColumn key="actions">ACTIONS</TableColumn>
          </TableHeader>
          <TableBody
            items={paginatedApps}
            isLoading={loading}
            loadingContent={<Spinner label="Loading applications..." />}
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

      {/* Confirmation Modal */}
      {confirmDialog && (
        <Modal isOpen={!!confirmDialog} onClose={() => setConfirmDialog(null)}>
          <ModalContent>
            <ModalHeader>
              Confirm {confirmDialog.action === "accept" ? "Accept" : "Reject"}{" "}
              Application
            </ModalHeader>
            <ModalBody>
              <p className="text-subtitle-text">
                Are you sure you want to {confirmDialog.action} the application
                from <strong>{confirmDialog.application.full_name}</strong> for{" "}
                <strong>{confirmDialog.application.business_name}</strong>?
              </p>
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onPress={() => setConfirmDialog(null)}>
                Cancel
              </Button>
              <Button
                color={confirmDialog.action === "accept" ? "success" : "danger"}
                onPress={() =>
                  handleAction(
                    confirmDialog.application.id,
                    confirmDialog.action
                  )
                }>
                Confirm{" "}
                {confirmDialog.action === "accept" ? "Accept" : "Reject"}
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      )}

      {/* View Details Modal */}
      {viewApplication && (
        <Modal
          size="2xl"
          isOpen={!!viewApplication}
          onClose={() => setViewApplication(null)}
          scrollBehavior="inside">
          <ModalContent>
            {(onClose) => (
              <>
                <ModalHeader className="flex flex-col gap-1">
                  Application Details
                  <span className="text-sm font-normal text-subtitle-text">
                    Submitted on{" "}
                    {new Date(viewApplication.created_at).toLocaleDateString()}
                  </span>
                </ModalHeader>
                <ModalBody>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <FileText size={20} className="text-primary" />
                        Business Info
                      </h3>
                      <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                        <div>
                          <p className="text-xs text-subtitle-text uppercase font-bold">
                            Business Name
                          </p>
                          <p className="font-medium">
                            {viewApplication.business_name}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-subtitle-text uppercase font-bold">
                            Cuisine Type
                          </p>
                          <p className="font-medium">
                            {viewApplication.cuisine_type}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-subtitle-text uppercase font-bold">
                            Address
                          </p>
                          <p className="font-medium">
                            {viewApplication.business_address}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-subtitle-text uppercase font-bold">
                            Registration Status
                          </p>
                          <Chip
                            size="sm"
                            color={
                              viewApplication.is_registered
                                ? "success"
                                : "warning"
                            }
                            variant="flat">
                            {viewApplication.is_registered
                              ? "Registered Business"
                              : "Unregistered"}
                          </Chip>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold flex items-center gap-2">
                        <FileText size={20} className="text-primary" />
                        Contact Info
                      </h3>
                      <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
                        <div>
                          <p className="text-xs text-subtitle-text uppercase font-bold">
                            Applicant Name
                          </p>
                          <p className="font-medium">
                            {viewApplication.full_name}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-subtitle-text uppercase font-bold">
                            Email
                          </p>
                          <div className="flex items-center gap-2">
                            <Mail size={16} className="text-subtitle-text" />
                            <a
                              href={`mailto:${viewApplication.email}`}
                              className="text-primary hover:underline">
                              {viewApplication.email}
                            </a>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-subtitle-text uppercase font-bold">
                            Phone
                          </p>
                          <div className="flex items-center gap-2">
                            <Phone size={16} className="text-subtitle-text" />
                            <a
                              href={`tel:${viewApplication.phone_number}`}
                              className="text-primary hover:underline">
                              {viewApplication.phone_number}
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-2 space-y-2">
                      <h3 className="text-lg font-semibold">Description</h3>
                      <div className="p-4 bg-gray-50 rounded-lg text-sm text-body-text whitespace-pre-wrap">
                        {viewApplication.store_description}
                      </div>
                    </div>
                  </div>
                </ModalBody>
                <ModalFooter>
                  <Button variant="light" onPress={onClose}>
                    Close
                  </Button>
                  {viewApplication.status === "pending" && (
                    <>
                      <Button
                        color="danger"
                        variant="flat"
                        startContent={<XCircle size={18} />}
                        onPress={() => {
                          onClose();
                          setConfirmDialog({
                            application: viewApplication,
                            action: "reject",
                          });
                        }}>
                        Reject
                      </Button>
                      <Button
                        color="success"
                        startContent={<CheckCircle2 size={18} />}
                        onPress={() => {
                          onClose();
                          setConfirmDialog({
                            application: viewApplication,
                            action: "accept",
                          });
                        }}>
                        Accept Application
                      </Button>
                    </>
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
      <FileText className="text-gray-400 mb-4" size={64} />
      <h3 className="text-xl font-semibold text-body-text mb-2">
        No applications found
      </h3>
      <p className="text-subtitle-text text-sm">
        Try adjusting your search or filter criteria
      </p>
    </div>
  );
}
