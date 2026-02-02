"use client";

import { useEffect, useState, useMemo } from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Button,
  Chip,
  Spinner,
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  Input,
  Pagination,
} from "@heroui/react";
import {
  Mail,
  CheckCircle2,
  XCircle,
  Clock,
  ArrowRight,
  Filter as FilterIcon,
  Search,
} from "lucide-react";
import { toast } from "sonner";
import { EmailChangeRequest } from "@/types";

export default function EmailChangeRequestsPage() {
  const [requests, setRequests] = useState<EmailChangeRequest[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<
    "all" | "pending" | "approved" | "rejected"
  >("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [confirmDialog, setConfirmDialog] = useState<{
    request: EmailChangeRequest;
    action: "approve" | "reject";
  } | null>(null);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/email-requests");
      const data = await res.json();
      setRequests(data);
    } catch (err) {
      console.error("Failed to fetch requests", err);
      toast.error("Failed to fetch requests");
    } finally {
      setLoading(false);
    }
  };

  const handleActionClick = (
    request: EmailChangeRequest,
    action: "approve" | "reject",
  ) => {
    setConfirmDialog({ request, action });
  };

  const confirmAction = async () => {
    if (!confirmDialog) return;

    const { request, action } = confirmDialog;

    try {
      const toastId = toast.loading(
        `${action === "approve" ? "Approving" : "Rejecting"} request...`,
      );

      const res = await fetch(`/api/email-requests/${action}`, {
        method: "POST",
        body: JSON.stringify({ id: request.id }),
      });
      const result = await res.json();

      toast.dismiss(toastId);

      if (res.ok) {
        toast.success(result.message);
        // Refresh data to get updated status
        fetchRequests();
        setConfirmDialog(null);
      } else {
        toast.error(result.error || "Action failed");
      }
    } catch (err) {
      console.error(err);
      toast.error("Server error");
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  // Filtering Logic
  const filteredRequests = useMemo(() => {
    return requests.filter((req) => {
      const matchesStatus = filter === "all" || req.status === filter;
      const matchesSearch =
        !searchQuery ||
        req.restaurants?.name
          .toLowerCase()
          .includes(searchQuery.toLowerCase()) ||
        req.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.old_email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        req.new_email.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesStatus && matchesSearch;
    });
  }, [requests, filter, searchQuery]);

  // Pagination Logic
  const pages = Math.ceil(filteredRequests.length / rowsPerPage);
  const paginatedRequests = useMemo(() => {
    const start = (page - 1) * rowsPerPage;
    return filteredRequests.slice(start, start + rowsPerPage);
  }, [filteredRequests, page, rowsPerPage]);

  // Stats
  // const stats = useMemo(() => {
  //   return {
  //     total: requests.length,
  //     pending: requests.filter((r) => r.status === "pending").length,
  //   };
  // }, [requests]);

  const topContent = useMemo(() => {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex justify-between gap-3 items-end">
          <Input
            isClearable
            className="w-full sm:max-w-[44%]"
            placeholder="Search request..."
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
                className="capitalize">
                Filter: {filter}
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
              <DropdownItem key="all">All Requests</DropdownItem>
              <DropdownItem key="pending">Pending</DropdownItem>
              <DropdownItem key="approved">Approved</DropdownItem>
              <DropdownItem key="rejected">Rejected</DropdownItem>
            </DropdownMenu>
          </Dropdown>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-subtitle-text text-sm">
            Total {filteredRequests.length} requests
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
  }, [filter, searchQuery, filteredRequests.length]);

  const bottomContent = useMemo(() => {
    return (
      <div className="py-2 px-2 flex justify-between items-center">
        <Pagination
          isCompact
          showControls
          showShadow
          color="primary"
          page={page}
          total={pages || 1}
          onChange={setPage}
        />
      </div>
    );
  }, [page, pages]);

  return (
    <div className="min-h-screen space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-body-text flex items-center gap-3">
            <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 p-3 rounded-2xl shadow-lg">
              <Mail className="text-white" size={28} />
            </div>
            Email Change Requests
          </h1>
          <p className="text-subtitle-text mt-2">
            Manage requests from restaurant owners to update their email
            addresses.
          </p>
        </div>
      </div>

      <div className="p-5 bg-white rounded-2xl shadow-sm border border-gray-border">
        <Table
          aria-label="Email change requests table"
          topContent={topContent}
          topContentPlacement="outside"
          bottomContent={bottomContent}
          bottomContentPlacement="outside"
          classNames={{
            wrapper: "min-h-[400px]",
          }}>
          <TableHeader>
            <TableColumn>RESTAURANT</TableColumn>
            <TableColumn>EMAIL CHANGE</TableColumn>
            <TableColumn>REQUESTED AT</TableColumn>
            <TableColumn>STATUS</TableColumn>
            <TableColumn>ACTIONS</TableColumn>
          </TableHeader>
          <TableBody
            items={paginatedRequests}
            emptyContent="No requests found"
            isLoading={loading}
            loadingContent={<Spinner label="Loading requests..." />}>
            {(item) => (
              <TableRow key={item.id}>
                <TableCell>
                  <div>
                    <p className="font-medium text-body-text">
                      {item.restaurants?.name || "Unknown Restaurant"}
                    </p>
                    <p className="text-xs text-subtitle-text font-mono mt-1">
                      ID: {item.restaurant_id.split("-")[0]}...
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <div className="text-sm">
                      <p className="text-danger line-through text-xs mb-1 opacity-70">
                        {item.old_email}
                      </p>
                      <div className="flex items-center gap-2 text-success font-medium">
                        <ArrowRight size={14} />
                        {item.new_email}
                      </div>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-subtitle-text">
                    <Clock size={14} />
                    {new Date(item.created_at).toLocaleDateString()}
                  </div>
                </TableCell>
                <TableCell>
                  <Chip
                    color={
                      item.status === "approved"
                        ? "success"
                        : item.status === "rejected"
                          ? "danger"
                          : "warning"
                    }
                    size="sm"
                    variant="flat"
                    className="capitalize">
                    {item.status}
                  </Chip>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    {item.status === "pending" && (
                      <>
                        <Button
                          size="sm"
                          isIconOnly
                          color="success"
                          variant="light"
                          onPress={() => handleActionClick(item, "approve")}>
                          <CheckCircle2 size={18} />
                        </Button>
                        <Button
                          size="sm"
                          isIconOnly
                          color="danger"
                          variant="light"
                          onPress={() => handleActionClick(item, "reject")}>
                          <XCircle size={18} />
                        </Button>
                      </>
                    )}
                  </div>
                </TableCell>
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
              Confirm{" "}
              {confirmDialog.action === "approve" ? "Approval" : "Rejection"}
            </ModalHeader>
            <ModalBody>
              <p className="text-subtitle-text">
                Are you sure you want to <strong>{confirmDialog.action}</strong>{" "}
                the email change request for{" "}
                <strong>{confirmDialog.request.restaurants?.name}</strong>?
              </p>
              <div className="mt-2 p-3 bg-gray-50 rounded-lg text-sm">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-subtitle-text w-16">Old:</span>
                  <span className="line-through text-danger">
                    {confirmDialog.request.old_email}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-subtitle-text w-16">New:</span>
                  <span className="text-success font-medium">
                    {confirmDialog.request.new_email}
                  </span>
                </div>
              </div>
            </ModalBody>
            <ModalFooter>
              <Button variant="light" onPress={() => setConfirmDialog(null)}>
                Cancel
              </Button>
              <Button
                color={
                  confirmDialog.action === "approve" ? "success" : "danger"
                }
                onPress={confirmAction}>
                Confirm{" "}
                {confirmDialog.action === "approve" ? "Approve" : "Reject"}
              </Button>
            </ModalFooter>
          </ModalContent>
        </Modal>
      )}
    </div>
  );
}
