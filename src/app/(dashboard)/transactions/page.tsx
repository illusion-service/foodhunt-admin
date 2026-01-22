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
} from "@heroui/react";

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
  credit: "success",
  debit: "danger",
};

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const limit = 10;

  const supabase = createClient();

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
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Transactions</h1>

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
  );
}
