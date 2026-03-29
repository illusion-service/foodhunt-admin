"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Transaction } from "@/types";
import {
  Table,
  TableHeader,
  TableBody,
  TableColumn,
  TableRow,
  TableCell,
  Pagination,
  Spinner,
  Chip,
  ChipProps,
  Card,
  CardBody,
} from "@heroui/react";
import { toast } from "sonner";
import {
  Banknote,
  Wallet,
  HandCoins,
  TrendingUp,
  ShoppingCart,
} from "lucide-react";

interface FinancialStats {
  totalProcessedVolume: number;
  totalPaidOut: number;
  totalPendingPayouts: number;
  estimatedPlatformRevenue: number;
  totalOrdersAmount: number;
}

const columns = [
  { name: "ID", uid: "id" },
  // { name: "USER", uid: "user" },
  { name: "AMOUNT", uid: "amount" },
  { name: "TYPE", uid: "type" },
  { name: "STATUS", uid: "status" },
  { name: "REFERENCE", uid: "reference" },
  { name: "DATE", uid: "created_at" },
];

const statusColorMap: Record<string, ChipProps["color"]> = {
  success: "success",
  pending: "warning",
  failed: "danger",
};

const typeColorMap: Record<string, ChipProps["color"]> = {
  checkout: "success",
  "fund wallet": "success",
  payout: "warning",
  refund: "danger",
  "card verification": "default",
};

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const limit = 10;

  const [financialStats, setFinancialStats] = useState<FinancialStats | null>(
    null,
  );
  const [statsLoading, setStatsLoading] = useState(true);

  const supabase = createClient();

  const fetchStats = async () => {
    try {
      setStatsLoading(true);
      const res = await fetch("/api/admin/financial-stats");
      if (!res.ok) throw new Error("Failed to fetch stats");
      const data = await res.json();
      setFinancialStats(data);
    } catch (error) {
      console.error(error);
      toast.error("Failed to load financial stats");
    } finally {
      setStatsLoading(false);
    }
  };

  const fetchTransactions = async (pageNumber: number) => {
    setLoading(true);
    const from = (pageNumber - 1) * limit;
    const to = from + limit - 1;

    try {
      const { data, count, error } = await supabase
        .from("transactions")
        .select(
          `
          *
        `,
          { count: "exact" },
        )
        .order("created_at", { ascending: false })
        .range(from, to);

      if (error) throw error;

      setTransactions((data as Transaction[]) || []);
      if (count) {
        setTotalPages(Math.ceil(count / limit));
      }
    } catch (error) {
      console.error("Error fetching transactions:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions(page);
  }, [page]);

  useEffect(() => {
    fetchStats();
  }, []);

  const renderCell = (transaction: Transaction, columnKey: React.Key) => {
    const cellValue = transaction[columnKey as keyof Transaction];

    switch (columnKey) {
      // case "user":
      //   return (
      //     <div className="flex flex-col">
      //       <p className="text-bold text-sm capitalize">
      //         {transaction.users?.first_name} {transaction.users?.last_name}
      //       </p>
      //       <p className="text-bold text-sm capitalize text-default-400">
      //         {transaction.users?.email}
      //       </p>
      //     </div>
      //   );
      case "amount":
        return (
          <div className="flex flex-col">
            <p className="text-bold text-sm capitalize">
              {new Intl.NumberFormat("en-NG", {
                style: "currency",
                currency: transaction.currency || "NGN",
              }).format(transaction.amount)}
            </p>
          </div>
        );
      case "type":
        return (
          <Chip
            className="capitalize"
            color={typeColorMap[transaction.type]}
            size="sm"
            variant="flat">
            {cellValue as string}
          </Chip>
        );
      case "status":
        return (
          <Chip
            className="capitalize"
            color={statusColorMap[transaction.status]}
            size="sm"
            variant="flat">
            {cellValue as string}
          </Chip>
        );
      case "created_at":
        return (
          <div className="flex flex-col">
            <p className="text-bold text-sm capitalize">
              {new Date(transaction.created_at).toLocaleDateString()}
            </p>
            <p className="text-tiny text-default-400">
              {new Date(transaction.created_at).toLocaleTimeString()}
            </p>
          </div>
        );
      case "id":
        return (
          <p className="text-bold text-sm capitalize text-default-400">
            {(cellValue as string).slice(0, 20)}...
          </p>
        );
      default:
        return cellValue as React.ReactNode;
    }
  };

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          Transactions & Financial Insights
        </h1>
        <p className="text-gray-600 mb-8">
          View overall platform finances and recent transactions
        </p>

        {/* Financial Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          <Card className="shadow-sm rounded-xl border-none bg-white">
            <CardBody className="flex flex-row items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">
                  Total Orders
                </p>
                {statsLoading ? (
                  <Spinner size="sm" />
                ) : (
                  <h4 className="text-2xl font-bold text-gray-900">
                    {new Intl.NumberFormat("en-NG", {
                      style: "currency",
                      currency: "NGN",
                    }).format(financialStats?.totalOrdersAmount || 0)}
                  </h4>
                )}
              </div>
              <div className="p-3 bg-indigo-50 rounded-xl">
                <ShoppingCart className="text-indigo-500" size={24} />
              </div>
            </CardBody>
          </Card>

          <Card className="shadow-sm rounded-xl border-none bg-white">
            <CardBody className="flex flex-row items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">
                  Total Processed
                </p>
                {statsLoading ? (
                  <Spinner size="sm" />
                ) : (
                  <h4 className="text-2xl font-bold text-gray-900">
                    {new Intl.NumberFormat("en-NG", {
                      style: "currency",
                      currency: "NGN",
                    }).format(financialStats?.totalProcessedVolume || 0)}
                  </h4>
                )}
              </div>
              <div className="p-3 bg-blue-50 rounded-xl">
                <Banknote className="text-blue-500" size={24} />
              </div>
            </CardBody>
          </Card>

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
                    }).format(financialStats?.totalPaidOut || 0)}
                  </h4>
                )}
              </div>
              <div className="p-3 bg-green-50 rounded-xl">
                <Wallet className="text-green-500" size={24} />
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
                  <h4 className="text-2xl font-bold text-gray-900">
                    {new Intl.NumberFormat("en-NG", {
                      style: "currency",
                      currency: "NGN",
                    }).format(financialStats?.totalPendingPayouts || 0)}
                  </h4>
                )}
              </div>
              <div className="p-3 bg-yellow-50 rounded-xl">
                <HandCoins className="text-yellow-600" size={24} />
              </div>
            </CardBody>
          </Card>

          <Card className="shadow-sm rounded-xl border-none bg-white">
            <CardBody className="flex flex-row items-center justify-between p-6">
              <div>
                <p className="text-sm font-medium text-gray-500 mb-1">
                  Platform Revenue
                </p>
                {statsLoading ? (
                  <Spinner size="sm" />
                ) : (
                  <h4 className="text-2xl font-bold text-gray-900">
                    {new Intl.NumberFormat("en-NG", {
                      style: "currency",
                      currency: "NGN",
                    }).format(financialStats?.estimatedPlatformRevenue || 0)}
                  </h4>
                )}
              </div>
              <div className="p-3 bg-purple-50 rounded-xl">
                <TrendingUp className="text-purple-500" size={24} />
              </div>
            </CardBody>
          </Card>
        </div>

        <div className="bg-white p-4 rounded-xl shadow-sm">
          <div className="flex items-center justify-between mb-4 px-2">
            <h2 className="text-lg font-semibold">Transaction History</h2>
          </div>
          <Table
            aria-label="Transactions table"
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
              items={transactions}
              loadingContent={<Spinner />}
              loadingState={loading ? "loading" : "idle"}
              emptyContent={"No transactions found"}>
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
