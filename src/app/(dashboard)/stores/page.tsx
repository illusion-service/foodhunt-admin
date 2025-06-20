"use client";

import { Button, Dialog, DialogTitle, DialogContent, DialogActions, Chip } from "@mui/material";
import { Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

interface Restaurant {
  id: string;
  name: string;
  city?: string;
  country?: string;
  is_active: boolean;
  owner_email?: string;
}

export default function StoresPage() {
  const [stores, setStores] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedStore, setSelectedStore] = useState<Restaurant | null>(null);
  const [actionType, setActionType] = useState<
    "activate" | "deactivate" | null
  >(null);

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

  const handleStoreAction = async () => {
    if (!selectedStore || !actionType) return;

    try {
      const res = await fetch(
        `/api/admin/restaurants/toggle?id=${selectedStore.id}&action=${actionType}`,
        {
          method: "POST",
        }
      );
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
    }
  };

  useEffect(() => {
    fetchStores();
  }, []);

  const total = stores.length;
  const active = stores.filter((s) => s.is_active).length;
  const inactive = total - active;

  return (
    <div className="p-4 space-y-8 max-w-6xl mx-auto">
      <h2 className="text-2xl font-bold">Stores Management</h2>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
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
                    {store.is_active ? (
                      <Button
                        className="!normal-case !font-semibold"
                        variant="outlined"
                        color="error"
                        onClick={() => {
                          setSelectedStore(store);
                          setActionType("deactivate");
                        }}>
                        Deactivate
                      </Button>
                    ) : (
                      <Button
                        variant="outlined"
                        className="!normal-case !font-semibold"
                        color="success"
                        onClick={() => {
                          setSelectedStore(store);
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
        open={!!selectedStore && !!actionType}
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
            onClick={handleStoreAction}
            variant="contained"
            color={actionType === "activate" ? "success" : "error"}>
            Confirm
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
