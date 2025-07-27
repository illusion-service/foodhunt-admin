"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import { BadgeCheck, Banknote, CalendarPlus, Eye, Store, X } from 'lucide-react';
import { useEffect, useState } from 'react';

import { createClient } from '@/lib/supabase/client';
import {
    Alert, Badge, Button, Card, CardContent, Chip, CircularProgress, Dialog, DialogActions,
    DialogContent, DialogTitle, IconButton, Paper, Snackbar, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, TextField, Tooltip
} from '@mui/material';

// import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';

interface IRestaurant {
  id: string;
  name: string;
  owner_email: string;
  owner_name: string;
  paystack_subaccount_code: string;
  payout_bank_name: string;
  payout_account_number: string;
  payout_account_name: string;
  paystack_subaccount_isverified: boolean;
}

interface IWithdrawalRequest {
  id: string;
  restaurant_id: string;
  amount: number;
  status: "pending" | "approved" | "rejected";
  requested_at: string;
  processed_at?: string;
  transaction_reference?: string;
  admin_comment?: string;
}


interface WithdrawalWithRestaurant extends IWithdrawalRequest {
  restaurants: IRestaurant;
}

interface PaystackTransferResponse {
  status: boolean;
  message: string;
  data: {
    reference: string;
    integration: number;
    domain: string;
    amount: number;
    currency: string;
    source: string;
    reason: string;
    recipient: number;
    status: string;
    transfer_code: string;
    id: number;
    createdAt: string;
    updatedAt: string;
  };
}

interface ConfirmationDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: (comment?: string) => void;
  type: "approve" | "reject";
  amount: number;
  restaurantName: string;
  loading: boolean;
}

interface RequestDetailsDialogProps {
  open: boolean;
  onClose: () => void;
  request: WithdrawalWithRestaurant | null;
}

const ConfirmationDialog: React.FC<ConfirmationDialogProps> = ({
  open,
  onClose,
  onConfirm,
  type,
  amount,
  restaurantName,
  loading,
}) => {
  const [comment, setComment] = useState("");

  const handleConfirm = () => {
    onConfirm(comment);
    setComment("");
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        {type === "approve"
          ? "Approve Withdrawal Request"
          : "Reject Withdrawal Request"}
      </DialogTitle>
      <DialogContent>
        <div className="space-y-4">
          <div className="p-4 bg-gray-bg rounded-lg">
            <p className="text-body-text font-medium">
              Restaurant: {restaurantName}
            </p>
            <p className="text-body-text font-medium">
              Amount: ₦{amount.toLocaleString()}
            </p>
          </div>
          <TextField
            fullWidth
            multiline
            rows={3}
            label="Admin Comment (Optional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder={
              type === "approve"
                ? "Add a note about the approval..."
                : "Provide reason for rejection..."
            }
          />
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          onClick={handleConfirm}
          variant="contained"
          color={type === "approve" ? "success" : "error"}
          disabled={loading}
          startIcon={loading && <CircularProgress size={20} />}>
          {loading
            ? "Processing..."
            : type === "approve"
            ? "Approve"
            : "Reject"}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const RequestDetailsDialog: React.FC<RequestDetailsDialogProps> = ({
  open,
  onClose,
  request,
}) => {
  if (!request) return null;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Withdrawal Request Details</DialogTitle>
      <DialogContent>
        <div className="space-y-6">
          {/* Restaurant Information */}
          <Card>
            <CardContent>
              <div className="flex items-center mb-3">
                <Store className="text-primary mr-2" />
                <p className="text-lg font-semibold text-body-text">
                  Restaurant Information
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-subtitle-text text-sm">Name</p>
                  <p className="text-body-text font-medium">
                    {request.restaurants.name}
                  </p>
                </div>
                <div>
                  <p className="text-subtitle-text text-sm">Owner</p>
                  <p className="text-body-text font-medium">
                    {request.restaurants.owner_name}
                  </p>
                </div>
                <div>
                  <p className="text-subtitle-text text-sm">Email</p>
                  <p className="text-body-text font-medium">
                    {request.restaurants.owner_email}
                  </p>
                </div>
                <div>
                  <p className="text-subtitle-text text-sm">
                    Subaccount Verified
                  </p>
                  <Chip
                    label={
                      request.restaurants.paystack_subaccount_isverified
                        ? "Verified"
                        : "Unverified"
                    }
                    color={
                      request.restaurants.paystack_subaccount_isverified
                        ? "success"
                        : "warning"
                    }
                    size="small"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Banking Information */}
          <Card>
            <CardContent>
              <div className="flex items-center mb-3">
                <Banknote className="text-primary mr-2" />
                <p className="text-lg font-semibold text-body-text">
                  Banking Information
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-subtitle-text text-sm">Bank Name</p>
                  <p className="text-body-text font-medium">
                    {request.restaurants.payout_bank_name}
                  </p>
                </div>
                <div>
                  <p className="text-subtitle-text text-sm">Account Number</p>
                  <p className="text-body-text font-medium">
                    {request.restaurants.payout_account_number}
                  </p>
                </div>
                <div className="col-span-2">
                  <p className="text-subtitle-text text-sm">Account Name</p>
                  <p className="text-body-text font-medium">
                    {request.restaurants.payout_account_name}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Request Information */}
          <Card>
            <CardContent>
              <div className="flex items-center mb-3">
                <Banknote className="text-primary mr-2" />
                <p className="text-lg font-semibold text-body-text">
                  Request Information
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-subtitle-text text-sm">Amount</p>
                  <p className="text-body-text font-medium text-xl">
                    ₦{request.amount.toLocaleString()}
                  </p>
                </div>
                <div>
                  <p className="text-subtitle-text text-sm">Status</p>
                  <Chip
                    label={request.status.toUpperCase()}
                    color={
                      request.status === "approved"
                        ? "success"
                        : request.status === "rejected"
                        ? "error"
                        : "warning"
                    }
                  />
                </div>
                <div>
                  <p className="text-subtitle-text text-sm">Requested At</p>
                  <p className="text-body-text font-medium">
                    {new Date(request.requested_at).toLocaleString()}
                  </p>
                </div>
                {request.processed_at && (
                  <div>
                    <p className="text-subtitle-text text-sm">Processed At</p>
                    <p className="text-body-text font-medium">
                      {new Date(request.processed_at).toLocaleString()}
                    </p>
                  </div>
                )}
                {request.transaction_reference && (
                  <div className="col-span-2">
                    <p className="text-subtitle-text text-sm">
                      Transaction Reference
                    </p>
                    <p className="text-body-text font-medium font-mono">
                      {request.transaction_reference}
                    </p>
                  </div>
                )}
                {request.admin_comment && (
                  <div className="col-span-2">
                    <p className="text-subtitle-text text-sm">Admin Comment</p>
                    <p className="text-body-text font-medium">
                      {request.admin_comment}
                    </p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
      </DialogActions>
    </Dialog>
  );
};

const AdminPayoutPage: React.FC = () => {
  const [withdrawalRequests, setWithdrawalRequests] = useState<
    WithdrawalWithRestaurant[]
  >([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    type: "approve" | "reject";
    requestId: string;
    amount: number;
    restaurantName: string;
  }>({
    open: false,
    type: "approve",
    requestId: "",
    amount: 0,
    restaurantName: "",
  });
  const [detailsDialog, setDetailsDialog] = useState<{
    open: boolean;
    request: WithdrawalWithRestaurant | null;
  }>({
    open: false,
    request: null,
  });
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: "success" | "error" | "warning" | "info";
  }>({
    open: false,
    message: "",
    severity: "success",
  });

  const supabase = createClient();

  const fetchWithdrawalRequests = async () => {
    try {
      const { data, error } = await supabase
        .from("withdrawal_requests")
        .select(
          `
          *,
          restaurants (
            id,
            name,
            owner_email,
            owner_name,
            paystack_subaccount_code,
            payout_bank_name,
            payout_account_number,
            payout_account_name,
            paystack_subaccount_isverified
          )
        `
        )
        .order("requested_at", { ascending: false });

      if (error) throw error;
      setWithdrawalRequests(data || []);
    } catch (error) {
      console.error("Error fetching withdrawal requests:", error);
      showSnackbar("Failed to fetch withdrawal requests", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWithdrawalRequests();
  }, []);

  const showSnackbar = (
    message: string,
    severity: "success" | "error" | "warning" | "info"
  ) => {
    setSnackbar({ open: true, message, severity });
  };

  const handlePaystackTransfer = async (
    amount: number,
    subaccountCode: string,
    reason: string
  ): Promise<string> => {
    // This would be your actual Paystack transfer API call
    // For now, I'll show the structure you'd need
    try {
      const response = await fetch("/api/paystack/transfer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          type: "nuban",
          name: reason,
          amount: amount * 100, // Paystack expects amount in kobo
          recipient: subaccountCode,
          reason: reason,
        }),
      });

      const data: PaystackTransferResponse = await response.json();

      if (!data.status) {
        throw new Error(data.message);
      }

      return data.data.reference;
    } catch (error) {
      console.error("Paystack transfer error:", error);
      throw error;
    }
  };

  const handleApproveRequest = async (requestId: string, comment?: string) => {
    setActionLoading(requestId);

    try {
      const request = withdrawalRequests.find((req) => req.id === requestId);
      if (!request) throw new Error("Request not found");

      // Check if restaurant has verified subaccount
    //   if (!request.restaurants.paystack_subaccount_isverified) {
    //     throw new Error("Restaurant subaccount is not verified");
    //   }

      if (!request.restaurants.paystack_subaccount_code) {
        throw new Error("Restaurant subaccount code is missing");
      }

      // Initiate Paystack transfer
      const transactionReference = await handlePaystackTransfer(
        request.amount,
        request.restaurants.paystack_subaccount_code,
        `Payout to ${request.restaurants.name}`
      );

      // Update request status in database
      const { error } = await supabase
        .from("withdrawal_requests")
        .update({
          status: "approved",
          processed_at: new Date().toISOString(),
          transaction_reference: transactionReference,
          admin_comment: comment,
        })
        .eq("id", requestId);

      if (error) throw error;

      // Refresh the list
      await fetchWithdrawalRequests();

      showSnackbar(
        "Withdrawal request approved and payment initiated",
        "success"
      );
      setConfirmDialog({ ...confirmDialog, open: false });
    } catch (error: any) {
      console.error("Error approving request:", error);
      showSnackbar(error.message || "Failed to approve request", "error");
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectRequest = async (requestId: string, comment?: string) => {
    setActionLoading(requestId);

    try {
      const { error } = await supabase
        .from("withdrawal_requests")
        .update({
          status: "rejected",
          processed_at: new Date().toISOString(),
          admin_comment: comment,
        })
        .eq("id", requestId);

      if (error) throw error;

      // Refresh the list
      await fetchWithdrawalRequests();

      showSnackbar("Withdrawal request rejected", "success");
      setConfirmDialog({ ...confirmDialog, open: false });
    } catch (error: any) {
      console.error("Error rejecting request:", error);
      showSnackbar(error.message || "Failed to reject request", "error");
    } finally {
      setActionLoading(null);
    }
  };

  const openConfirmDialog = (
    type: "approve" | "reject",
    requestId: string,
    amount: number,
    restaurantName: string
  ) => {
    setConfirmDialog({
      open: true,
      type,
      requestId,
      amount,
      restaurantName,
    });
  };

  const openDetailsDialog = (request: WithdrawalWithRestaurant) => {
    setDetailsDialog({
      open: true,
      request,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "success";
      case "rejected":
        return "error";
      default:
        return "warning";
    }
  };

  const pendingRequests = withdrawalRequests.filter(
    (req) => req.status === "pending"
  );
  const totalPendingAmount = pendingRequests.reduce(
    (sum, req) => sum + req.amount,
    0
  );

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <CircularProgress />
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-bg min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-body-text mb-2">
            Payout Management
          </h1>
          <p className="text-subtitle-text">
            Review and process withdrawal requests from restaurants
          </p>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-subtitle-text text-sm">Pending Requests</p>
                  <p className="text-2xl font-bold text-body-text">
                    {pendingRequests.length}
                  </p>
                </div>
                <Badge badgeContent={pendingRequests.length} color="warning">
                  <CalendarPlus className="text-warning text-4xl" />
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-subtitle-text text-sm">Pending Amount</p>
                  <p className="text-2xl font-bold text-body-text">
                    ₦{totalPendingAmount.toLocaleString()}
                  </p>
                </div>
                <Banknote className="text-primary text-4xl" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-subtitle-text text-sm">Total Requests</p>
                  <p className="text-2xl font-bold text-body-text">
                    {withdrawalRequests.length}
                  </p>
                </div>
                <Banknote className="text-info text-4xl" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Withdrawal Requests Table */}
        <Card>
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-body-text">
                Withdrawal Requests
              </h2>
              <Button
                variant="outlined"
                onClick={fetchWithdrawalRequests}
                disabled={loading}>
                Refresh
              </Button>
            </div>

            <TableContainer component={Paper} elevation={0}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Restaurant</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Requested</TableCell>
                    <TableCell>Processed</TableCell>
                    <TableCell align="center">Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {withdrawalRequests.map((request) => (
                    <TableRow key={request.id} hover>
                      <TableCell>
                        <div>
                          <p className="font-medium text-body-text">
                            {request.restaurants.name}
                          </p>
                          <p className="text-sm text-subtitle-text">
                            {request.restaurants.owner_email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="font-semibold text-body-text">
                          ₦{request.amount.toLocaleString()}
                        </p>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={request.status.toUpperCase()}
                          color={getStatusColor(request.status) as any}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <p className="text-sm text-body-text">
                          {new Date(request.requested_at).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-subtitle-text">
                          {new Date(request.requested_at).toLocaleTimeString()}
                        </p>
                      </TableCell>
                      <TableCell>
                        {request.processed_at ? (
                          <div>
                            <p className="text-sm text-body-text">
                              {new Date(
                                request.processed_at
                              ).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-subtitle-text">
                              {new Date(
                                request.processed_at
                              ).toLocaleTimeString()}
                            </p>
                          </div>
                        ) : (
                          <p className="text-sm text-subtitle-text">-</p>
                        )}
                      </TableCell>
                      <TableCell align="center">
                        <div className="flex justify-center space-x-1">
                          <Tooltip title="View Details">
                            <IconButton
                              size="small"
                              onClick={() => openDetailsDialog(request)}>
                              <Eye />
                            </IconButton>
                          </Tooltip>

                          {request.status === "pending" && (
                            <>
                              <Tooltip title="Approve">
                                <IconButton
                                  size="small"
                                  color="success"
                                  onClick={() =>
                                    openConfirmDialog(
                                      "approve",
                                      request.id,
                                      request.amount,
                                      request.restaurants.name
                                    )
                                  }
                                  disabled={actionLoading === request.id}>
                                  {actionLoading === request.id ? (
                                    <CircularProgress size={20} />
                                  ) : (
                                    <BadgeCheck />
                                  )}
                                </IconButton>
                              </Tooltip>

                              <Tooltip title="Reject">
                                <IconButton
                                  size="small"
                                  color="error"
                                  onClick={() =>
                                    openConfirmDialog(
                                      "reject",
                                      request.id,
                                      request.amount,
                                      request.restaurants.name
                                    )
                                  }
                                  disabled={actionLoading === request.id}>
                                  <X />
                                </IconButton>
                              </Tooltip>
                            </>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {withdrawalRequests.length === 0 && (
              <div className="text-center py-8">
                <p className="text-subtitle-text">
                  No withdrawal requests found
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        open={confirmDialog.open}
        onClose={() => setConfirmDialog({ ...confirmDialog, open: false })}
        onConfirm={(comment) =>
          confirmDialog.type === "approve"
            ? handleApproveRequest(confirmDialog.requestId, comment)
            : handleRejectRequest(confirmDialog.requestId, comment)
        }
        type={confirmDialog.type}
        amount={confirmDialog.amount}
        restaurantName={confirmDialog.restaurantName}
        loading={actionLoading === confirmDialog.requestId}
      />

      {/* Details Dialog */}
      <RequestDetailsDialog
        open={detailsDialog.open}
        onClose={() => setDetailsDialog({ open: false, request: null })}
        request={detailsDialog.request}
      />

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}>
        <Alert
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default AdminPayoutPage;
