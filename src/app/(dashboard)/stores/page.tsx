"use client";

import {
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Menu,
  MenuItem,
  IconButton,
} from "@mui/material";
import { Loader2, MoreVertical } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

interface Restaurant {
  id: string;
  name: string;
  city?: string;
  country?: string;
  is_active: boolean;
  owner_email?: string;
  owner_name: string | null;
  owner_national_id_url: string | null;
  kyc_agreement_signed: boolean | null;
  kyc_agreement_signed_at: string | null;
  kyc_status: string | null;
  kyc_reviewer_note: string | null;
  kyc_last_reviewed_at: string | null;
}

export default function StoresPage() {
  const [stores, setStores] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedStore, setSelectedStore] = useState<Restaurant | null>(null);
  const [actionType, setActionType] = useState<
    "activate" | "deactivate" | "kyc-approved" | "kyc-rejected" | "kyc" | null
  >(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [kycNote, setKycNote] = useState("");

  const fetchStores = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/restaurants");
      const data = await res.json();
      if (res.ok) {
        setStores(data);
      } else {
        toast.error("Failed to load stores");
      }
    } catch {
      toast.error("Server error");
    } finally {
      setLoading(false);
    }
  };

  console.log("stores", stores);

  const handleStoreAction = async (action?: string) => {
    if (!selectedStore || !actionType) return;

    console.log("actionType", action);

    try {
      let url = "";
      let method = "POST";

      if (actionType === "activate" || actionType === "deactivate") {
        url = `/api/admin/restaurants/toggle?id=${selectedStore.id}&action=${actionType}`;
      } else {
        url = `/api/admin/restaurants/kyc-action?id=${
          selectedStore.id
        }&action=${action}`;
        method = "PATCH";
      }

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: actionType.includes("kyc-")
          ? JSON.stringify({ note: kycNote })
          : undefined,
      });

      const result = await res.json();
      if (res.ok) {
        toast.success(result.message);
        fetchStores();
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Server error");
    } finally {
      setSelectedStore(null);
      setActionType(null);
      setKycNote("");
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const total = stores.length;
  const active = stores.filter((s) => s.is_active).length;
  const inactive = total - active;
  const kycVerified = stores.filter((s) => s?.kyc_status === "approved").length;

  const handleMenuClick = (
    event: React.MouseEvent<HTMLElement>,
    store: Restaurant
  ) => {
    setAnchorEl(event.currentTarget);
    setSelectedStore(store);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const getKycStatusColor = (status: string | null) => {
    switch (status) {
      case "approved":
        return "success";
      case "rejected":
        return "error";
      case "pending":
        return "warning";
      default:
        return "default";
    }
  };

  return (
    <div className="p-4 space-y-8 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold">Stores Management</h2>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border text-center">
          <p className="text-gray-500 text-sm">Total Stores</p>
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
        <div className="bg-white p-4 rounded-xl border text-center">
          <p className="text-gray-500 text-sm">KYC Verified</p>
          <p className="text-xl font-semibold">{kycVerified}</p>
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
                <th className="px-4 py-3">Store</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Owner</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">KYC Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {stores.map((store) => (
                <tr key={store.id} className="border-t">
                  <td className="px-4 py-3">{store.name}</td>
                  <td className="px-4 py-3">
                    {store.city}, {store.country}
                  </td>
                  <td className="px-4 py-3">{store.owner_email}</td>
                  <td className="px-4 py-3">
                    <Chip
                      label={store.is_active ? "Active" : "Disabled"}
                      className={`${
                        store.is_active
                          ? "!bg-green-100 !text-green-600"
                          : "!bg-red-100 !text-red-600"
                      } !rounded-full !px-3 !py-1 !text-sm`}
                    />
                  </td>
                  <td className="px-4 py-3">
                    <Chip
                      label={store?.kyc_status || "Not submitted"}
                      color={getKycStatusColor(store?.kyc_status || null)}
                      className="!rounded-full !px-3 !py-1 !text-sm !capitalize"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <IconButton
                      onClick={(e) => handleMenuClick(e, store)}
                      size="small">
                      <MoreVertical className="h-4 w-4" />
                    </IconButton>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}>
        <MenuItem
          onClick={() => {
            setActionType(selectedStore?.is_active ? "deactivate" : "activate");
            handleMenuClose();
          }}>
          {selectedStore?.is_active ? "Deactivate" : "Activate"} Store
        </MenuItem>
        <MenuItem
          onClick={() => {
            setActionType("kyc");
            handleMenuClose();
          }}>
          View KYC Details
        </MenuItem>
      </Menu>

      {/* Status Change Dialog */}
      <Dialog
        open={
          !!selectedStore &&
          (actionType === "activate" || actionType === "deactivate")
        }
        onClose={() => setSelectedStore(null)}>
        <DialogTitle>Confirm Action</DialogTitle>
        <DialogContent>
          Are you sure you want to {actionType} this store?
        </DialogContent>
        <DialogActions>
          <Button
            className="!normal-case !font-semibold !text-gray-600"
            onClick={() => setSelectedStore(null)}>
            Cancel
          </Button>
          <Button
            className="!normal-case !font-semibold"
            onClick={() => handleStoreAction()}
            variant="contained"
            color={actionType === "activate" ? "success" : "error"}>
            Confirm
          </Button>
        </DialogActions>
      </Dialog>

      {/* KYC Details Dialog */}
      <Dialog
        open={!!selectedStore && actionType === "kyc"}
        onClose={() => {
          setSelectedStore(null);
          setActionType(null);
        }}
        maxWidth="md"
        fullWidth>
        <DialogTitle>KYC Details</DialogTitle>
        <DialogContent className="space-y-4">
          {selectedStore?.kyc_agreement_signed ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-gray-500 text-sm">Owner Name</p>
                <p className="font-medium">
                  {selectedStore.owner_name || "Not provided"}
                </p>
              </div>
              <div>
                <p className="text-gray-500 text-sm">KYC Status</p>
                <Chip
                  label={selectedStore.kyc_status || "pending"}
                  color={getKycStatusColor(selectedStore.kyc_status)}
                  className="!rounded-full !px-3 !py-1 !text-sm"
                />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Agreement Signed</p>
                <p className="font-medium">
                  {selectedStore.kyc_agreement_signed ? "Yes" : "No"}
                  {selectedStore.kyc_agreement_signed_at &&
                    ` (${new Date(
                      selectedStore.kyc_agreement_signed_at
                    ).toLocaleDateString()})`}
                </p>
              </div>
              <div>
                <p className="text-gray-500 text-sm">Last Reviewed</p>
                <p className="font-medium">
                  {selectedStore.kyc_last_reviewed_at
                    ? new Date(
                        selectedStore.kyc_last_reviewed_at
                      ).toLocaleDateString()
                    : "Not reviewed"}
                </p>
              </div>
              {selectedStore.owner_national_id_url && (
                <div className="col-span-2">
                  <p className="text-gray-500 text-sm">National ID</p>
                  <a
                    href={selectedStore.owner_national_id_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 underline">
                    View Document
                  </a>
                </div>
              )}
              {selectedStore.kyc_reviewer_note && (
                <div className="col-span-2">
                  <p className="text-gray-500 text-sm">Reviewer Note</p>
                  <p className="font-medium">
                    {selectedStore.kyc_reviewer_note}
                  </p>
                </div>
              )}
              {selectedStore.kyc_status === "pending" && (
                <div className="col-span-2 space-y-4 pt-4">
                  <div>
                    <p className="text-gray-500 text-sm mb-2">
                      Add Note (Optional)
                    </p>
                    <textarea
                      className="w-full border rounded p-2"
                      rows={3}
                      value={kycNote}
                      onChange={(e) => setKycNote(e.target.value)}
                      placeholder="Add any notes for the review..."
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button
                      variant="outlined"
                      className="!text-red-600 !border !border-red-600 !rounded-[8px] !px-8 !py-3 !font-semibold"
                      color="error"
                      onClick={() => {
                        setActionType("kyc-rejected");
                        handleStoreAction("rejected");
                      }}>
                      Reject
                    </Button>
                    <Button
                      className="!bg-green-600 !rounded-[8px] !px-8 !py-3 !font-semibold !text-white"
                      onClick={() => {
                        setActionType("kyc-approved");
                        handleStoreAction("approved");
                      }}>
                      Approve
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p>No KYC details submitted for this store.</p>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setSelectedStore(null)}>Close</Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
