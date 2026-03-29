"use client";

import { Banknote, CheckCircle, Clock, RotateCw, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { createClient } from '@/lib/supabase/client';
import { Payout } from '@/types';
import {
    Button, Card, CardBody, Chip, ChipProps, Pagination, Spinner, Table, TableBody, TableCell,
    TableColumn, TableHeader, TableRow
} from '@heroui/react';

interface PayoutStats {
  totalPaidOutAmount: number;
  successfulCount: number;
  pendingAmount: number;
  pendingCount: number;
  failedAmount: number;
  failedCount: number;
}

const columns = [
  { name: "ID", uid: "id" },
  { name: "RESTAURANT", uid: "restaurant" },
  { name: "AMOUNT", uid: "amount" },
  { name: "STATUS", uid: "status" },
  { name: "METHOD", uid: "method" },
  { name: "FAILURE REASON", uid: "failure_reason" },
  { name: "CREATED AT", uid: "created_at" },
  { name: "ACTIONS", uid: "actions" },
];

const statusColorMap: Record<string, ChipProps["color"]> = {
  success: "success",
  pending: "warning",
  failed: "danger",
};

export default function AdminPayoutPage() {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const limit = 10;

  const [stats, setStats] = useState<PayoutStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const supabase = createClient();

  const fetchGlobalStats = async () => {
    try {
      setStatsLoading(true);
      const res = await fetch("/api/admin/payouts/stats");
      if (!res.ok) throw new Error("Failed to fetch payout stats");
      const data = await res.json();
      setStats(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load payout stats");
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchPayouts = async (pageNumber: number) => {
    setLoading(true);
    const from = (pageNumber - 1) * limit;
    const to = from + limit - 1;

    try {
      const { data, count, error } = await supabase
        .from("payouts")
        .select(
          `
          *,
          restaurants (
            name
          )
        `,
          { count: "exact" },
        )
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) throw error;

      setPayouts((data as Payout[]) || []);
      if (count) {
        setTotalPages(Math.ceil(count / limit));
      }
    } catch (error) {
      console.error("Error fetching payouts:", error);
      toast.error("Failed to fetch payouts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayouts(page);
  }, [page]);

  useEffect(() => {
    fetchGlobalStats();
  }, []);

  const handleRetry = async (payoutId: string) => {
    try {
      const response = await fetch("/api/payouts/retry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payout_id: payoutId }),
      });

      const data = await response.json();

      if (!data.success) throw new Error(data.error || "Retry failed");

      toast.success("Payout retry processed successfully");
      fetchPayouts(page); // Refresh data
    } catch (error) {
      console.error("Error retrying payout:", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to retry payout",
      );
    }
  };

  const renderCell = (payout: Payout, columnKey: React.Key) => {
    const cellValue = payout[columnKey as keyof Payout];

    switch (columnKey) {
      case "restaurant":
        return (
          <p className="text-bold text-sm capitalize">
            {payout.restaurants?.name || "Unknown"}
          </p>
        );
      case "amount":
        return (
          <div className="flex flex-col">
            <p className="text-bold text-sm capitalize">
              {new Intl.NumberFormat("en-NG", {
                style: "currency",
                currency: payout.currency || "NGN",
              }).format(payout.amount)}
            </p>
            <p className="text-tiny text-default-400">
              Fee:{" "}
              {new Intl.NumberFormat("en-NG", {
                style: "currency",
                currency: payout.currency || "NGN",
              }).format(payout.fee_deducted || 0)}
            </p>
          </div>
        );
      case "status":
        return (
          <Chip
            className="capitalize"
            color={statusColorMap[payout.status]}
            size="sm"
            variant="flat">
            {cellValue as string}
          </Chip>
        );
      case "created_at":
        return (
          <div className="flex flex-col">
            <p className="text-bold text-sm capitalize">
              {new Date(payout.created_at).toLocaleDateString()}
            </p>
            <p className="text-tiny text-default-400">
              {new Date(payout.created_at).toLocaleTimeString()}
            </p>
          </div>
        );
      case "id":
        return (
          <p className="text-bold text-sm capitalize text-default-400">
            {(cellValue as string).slice(0, 8)}...
          </p>
        );
      case "actions":
        return (
          <div className="relative flex items-center justify-center gap-2">
            {payout.status === "failed" && (
              <Button
                size="sm"
                color="primary"
                variant="flat"
                onPress={() => handleRetry(payout.id)}
                startContent={<RotateCw size={16} />}>
                Retry
              </Button>
            )}
          </div>
        );
      default:
        return cellValue as React.ReactNode;
    }
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Payouts Dashboard
        </h1>
        <p className="text-gray-600 mb-8">View and manage payouts</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="shadow-sm rounded-xl border-none bg-white">
            <CardBody className="flex flex-row items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">
                  Total Paid Out
                </p>
                {statsLoading ? (
                  <Spinner size="sm" />
                ) : (
                  <h4 className="text-2xl font-bold text-gray-900">
                    {new Intl.NumberFormat("en-NG", {
                      style: "currency",
                      currency: "NGN",
                    }).format(stats?.totalPaidOutAmount || 0)}
                  </h4>
                )}
              </div>
              <div className="p-3 bg-green-50 rounded-xl">
                <Banknote className="text-green-500" size={24} />
              </div>
            </CardBody>
          </Card>

          <Card className="shadow-sm rounded-xl border-none bg-white">
            <CardBody className="flex flex-row items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">
                  Successful Payouts
                </p>
                {statsLoading ? (
                  <Spinner size="sm" />
                ) : (
                  <h4 className="text-2xl font-bold text-gray-900">
                    {stats?.successfulCount || 0}
                  </h4>
                )}
              </div>
              <div className="p-3 bg-blue-50 rounded-xl">
                <CheckCircle className="text-blue-500" size={24} />
              </div>
            </CardBody>
          </Card>

          <Card className="shadow-sm rounded-xl border-none bg-white">
            <CardBody className="flex flex-row items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">
                  Pending Payouts
                </p>
                {statsLoading ? (
                  <Spinner size="sm" />
                ) : (
                  <div className="flex flex-col">
                    <h4 className="text-2xl font-bold text-gray-900">
                      {new Intl.NumberFormat("en-NG", {
                        style: "currency",
                        currency: "NGN",
                      }).format(stats?.pendingAmount || 0)}
                    </h4>
                    <p className="text-xs text-gray-400 mt-1">
                      {stats?.pendingCount || 0} requests
                    </p>
                  </div>
                )}
              </div>
              <div className="p-3 bg-yellow-50 rounded-xl">
                <Clock className="text-yellow-600" size={24} />
              </div>
            </CardBody>
          </Card>

          <Card className="shadow-sm rounded-xl border-none bg-white">
            <CardBody className="flex flex-row items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">
                  Failed/Cancelled
                </p>
                {statsLoading ? (
                  <Spinner size="sm" />
                ) : (
                  <div className="flex flex-col">
                    <h4 className="text-2xl font-bold text-gray-900">
                      {new Intl.NumberFormat("en-NG", {
                        style: "currency",
                        currency: "NGN",
                      }).format(stats?.failedAmount || 0)}
                    </h4>
                    <p className="text-xs text-gray-400 mt-1">
                      {stats?.failedCount || 0} requests
                    </p>
                  </div>
                )}
              </div>
              <div className="p-3 bg-red-50 rounded-xl">
                <XCircle className="text-red-500" size={24} />
              </div>
            </CardBody>
          </Card>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-4 px-2">
            <h2 className="text-lg font-semibold">Payout Requests</h2>
            <Button
              size="sm"
              variant="ghost"
              onPress={() => fetchPayouts(page)}
              disabled={loading}>
              Refresh
            </Button>
          </div>

          <Table
            aria-label="Payouts table"
            bottomContent={
              totalPages > 0 ? (
                <div className="flex w-full justify-center">
                  <Pagination
                    isCompact
                    showControls
                    showShadow
                    color="primary"
                    page={page}
                    total={totalPages}
                    onChange={(page) => setPage(page)}
                  />
                </div>
              ) : null
            }>
            <TableHeader columns={columns}>
              {(column) => (
                <TableColumn
                  key={column.uid}
                  align={column.uid === "amount" ? "end" : "start"}>
                  {column.name}
                </TableColumn>
              )}
            </TableHeader>
            <TableBody
              items={payouts}
              loadingContent={<Spinner />}
              loadingState={loading ? "loading" : "idle"}
              emptyContent={"No payouts found"}>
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
      </div>
    </div>
  );
}
