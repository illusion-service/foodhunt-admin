"use client";

import { useState, useEffect, useCallback } from "react";
import { Search, X, Store } from "lucide-react";
import { Input, Chip, Checkbox, Spinner, Avatar } from "@heroui/react";
import { Store as StoreType } from "@/types";

interface StoreSelectorProps {
  selectedStoreIds: string[];
  onSelectionChange: (ids: string[]) => void;
}

export function StoreSelector({
  selectedStoreIds,
  onSelectionChange,
}: StoreSelectorProps) {
  const [stores, setStores] = useState<StoreType[]>([]);
  const [filteredStores, setFilteredStores] = useState<StoreType[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchStores = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/restaurants?limit=1000");
      const data = await res.json();
      if (res.ok) {
        setStores(data.data || []);
        setFilteredStores(data.data || []);
      }
    } catch (error) {
      console.error("Failed to fetch stores:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  useEffect(() => {
    if (searchQuery.trim() === "") {
      setFilteredStores(stores);
    } else {
      const query = searchQuery.toLowerCase();
      setFilteredStores(
        stores.filter(
          (store) =>
            store.name.toLowerCase().includes(query) ||
            store.email?.toLowerCase().includes(query),
        ),
      );
    }
  }, [searchQuery, stores]);

  const toggleStore = (storeId: string) => {
    if (selectedStoreIds.includes(storeId)) {
      onSelectionChange(selectedStoreIds.filter((id) => id !== storeId));
    } else {
      onSelectionChange([...selectedStoreIds, storeId]);
    }
  };

  const getSelectedStores = () => {
    return stores.filter((store) => selectedStoreIds.includes(store.id));
  };

  const selectAll = () => {
    onSelectionChange(filteredStores.map((s) => s.id));
  };

  const deselectAll = () => {
    onSelectionChange([]);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <Input
          placeholder="Search stores..."
          value={searchQuery}
          onValueChange={setSearchQuery}
          startContent={<Search size={18} className="text-subtitle-text" />}
          isClearable
          onClear={() => setSearchQuery("")}
          variant="bordered"
          classNames={{
            input: "text-body-text",
          }}
        />
        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={selectAll}
            className="text-sm text-primary hover:underline">
            Select All
          </button>
          <span className="text-gray-300">|</span>
          <button
            onClick={deselectAll}
            className="text-sm text-subtitle-text hover:underline">
            Clear
          </button>
        </div>
      </div>

      {/* Selected Stores Chips */}
      {selectedStoreIds.length > 0 && (
        <div className="flex flex-wrap gap-2 p-3 bg-gray-bg rounded-xl">
          {getSelectedStores().map((store) => (
            <Chip
              key={store.id}
              onClose={() => toggleStore(store.id)}
              variant="flat"
              color="primary"
              avatar={
                <Avatar
                  name={store.name}
                  src={store.logo_url}
                  size="sm"
                  className="w-5 h-5"
                />
              }>
              {store.name}
            </Chip>
          ))}
          <span className="text-sm text-subtitle-text self-center ml-2">
            {selectedStoreIds.length} store
            {selectedStoreIds.length !== 1 ? "s" : ""} selected
          </span>
        </div>
      )}

      {/* Store List */}
      <div className="max-h-[300px] overflow-y-auto rounded-xl border border-gray-border">
        {loading ? (
          <div className="flex items-center justify-center p-8">
            <Spinner size="lg" />
          </div>
        ) : filteredStores.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-subtitle-text">
            <Store size={40} className="mb-2 opacity-50" />
            <p>No stores found</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-border">
            {filteredStores.map((store) => (
              <div
                key={store.id}
                onClick={() => toggleStore(store.id)}
                className={`flex items-center gap-3 p-3 cursor-pointer transition-colors ${
                  selectedStoreIds.includes(store.id)
                    ? "bg-primary/5"
                    : "hover:bg-gray-50"
                }`}>
                <Checkbox
                  isSelected={selectedStoreIds.includes(store.id)}
                  onValueChange={() => toggleStore(store.id)}
                  color="primary"
                />
                <Avatar
                  name={store.name}
                  src={store.logo_url}
                  size="sm"
                  className="flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-body-text truncate">
                    {store.name}
                  </p>
                  <p className="text-sm text-subtitle-text truncate">
                    {store.email}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
