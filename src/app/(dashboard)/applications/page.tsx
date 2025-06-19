"use client";

import { useEffect, useState } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  Card,
  CardContent,
  Chip,
  TablePagination,
} from "@mui/material";
import { toast } from "sonner";
// import { v4 as uuidv4 } from "uuid";
import { Copy, Loader2 } from "lucide-react";
import { AppButton } from "@/components";

interface IApplication {
  id: string;
  full_name: string;
  business_name: string;
  email: string;
  phone_number: string;
  status: "pending" | "accepted" | "rejected";
  signup_code?: string;
}

interface IConfirmActionProps {
  id: string;
  action: "accept" | "reject";
}

export default function StoreApplicationsPage() {
  const [applications, setApplications] = useState<IApplication[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);
  const [confirmDialog, setConfirmDialog] =
    useState<IConfirmActionProps | null>(null);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const handleChangePage = (_: unknown, newPage: number) => setPage(newPage);
  const handleChangeRowsPerPage = (e: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(e.target.value, 10));
    setPage(0);
  };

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

  const filteredApps = applications.filter((app) =>
    filter === "all" ? true : app.status === filter
  );

  const paginatedApps = filteredApps.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage
  );

  return (
    <div className="p-4 space-y-6">
      <h2 className="font-bold text-[24px] md:text-[36px]">
        Store Applications
      </h2>

      <div className="flex gap-4 flex-wrap">
        {[
          { label: "All", key: "all" },
          { label: "Accepted", key: "accepted" },
          { label: "Pending", key: "pending" },
          { label: "Rejected", key: "rejected" },
        ].map((stat) => (
          <Button
            key={stat.key}
            variant={filter === stat.key ? "contained" : "outlined"}
            onClick={() => setFilter(stat.key)}
            className="!font-semibold !normal-case !shadow-none !rounded-[8px]">
            {stat.label}
          </Button>
        ))}
      </div>

      <Card className="overflow-auto !shadow-none !rounded-[12px]">
        <CardContent>
          {loading ? (
            <div className="flex justify-center p-6">
              <Loader2 className="animate-spin" />
            </div>
          ) : (
            <>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Name</TableCell>
                    <TableCell>Business</TableCell>
                    <TableCell>Email</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Signup Code</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {paginatedApps.map((app: IApplication) => (
                    <TableRow key={app.id}>
                      <TableCell>{app.full_name}</TableCell>
                      <TableCell>{app.business_name}</TableCell>
                      <TableCell>{app.email}</TableCell>
                      <TableCell>{app.phone_number}</TableCell>
                      <TableCell>
                        <Chip
                          label={app.status}
                          className={`${
                            app.status === "pending"
                              ? "!bg-blue-100 !text-blue-600"
                              : app.status === "accepted"
                              ? "!bg-green-100 !text-green-600"
                              : "!bg-red-100 !text-red-600"
                          } !rounded-[8px] !text-xs !capitalize`}
                        />
                      </TableCell>
                      <TableCell>
                        {app.signup_code ? (
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bricolage font-bold">
                              {app.signup_code}
                            </span>
                            <Button
                              size="small"
                              onClick={() => {
                                navigator.clipboard.writeText(app.signup_code!);
                                toast.success("Copied");
                              }}
                              className="!min-w-0 !p-1 !text-xs !rounded-md !text-gray-600">
                              <Copy className="w-5 h-5 text-secondary" />
                            </Button>
                          </div>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          {app.status === "pending" && (
                            <>
                              <Button
                                className="!text-green-600 !rounded-[8px] !normal-case"
                                onClick={() =>
                                  setConfirmDialog({
                                    id: app.id,
                                    action: "accept",
                                  })
                                }>
                                Accept
                              </Button>
                              <Button
                                className="!text-red-600 !rounded-[8px] !normal-case"
                                onClick={() =>
                                  setConfirmDialog({
                                    id: app.id,
                                    action: "reject",
                                  })
                                }>
                                Reject
                              </Button>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={filteredApps.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Confirmation Dialog */}
      <Dialog open={!!confirmDialog} onClose={() => setConfirmDialog(null)}>
        <DialogTitle>Confirm Action</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to {confirmDialog?.action} this application?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button
            className="!normal-case !text-base !text-gray-600"
            onClick={() => setConfirmDialog(null)}>
            Cancel
          </Button>
          <AppButton
            extraClass={`${
              confirmDialog?.action === "accept"
                ? "!bg-green-600 text-white"
                : "!bg-red-600 text-white"
            } !border-transparent`}
            click={() => {
              if (confirmDialog) {
                handleAction(confirmDialog.id, confirmDialog.action);
              }
            }}>
            Confirm
          </AppButton>
        </DialogActions>
      </Dialog>
    </div>
  );
}
