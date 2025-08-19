"use client";

import { Banknote, Calendar } from 'lucide-react';
import { useEffect, useState } from 'react';

import {
    Alert, Button, Card, CardContent, Chip, CircularProgress, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TablePagination, TableRow, Typography
} from '@mui/material';

interface ISettlement {
  id: number;
  domain: string;
  status: "success" | "pending";
  currency: string;
  integration: number;
  total_amount: number;
  effective_amount: number;
  total_fees: number;
  total_processed: number;
  deductions: null | string | number;
  settlement_date: string;
  settled_by: null | string;
  createdAt: string;
  updatedAt: string;
}

interface IApiResponse {
  status: boolean;
  message: string;
  data: ISettlement[];
  meta: {
    total: number;
    skipped: number;
    perPage: number;
    page: number;
    pageCount: number;
  };
}

type TFetchStatus = "idle" | "loading" | "success" | "error";

const AdminPayoutPage: React.FC = () => {
  const [settlements, setSettlements] = useState<ISettlement[]>([]);
  const [fetchStatus, setFetchStatus] = useState<TFetchStatus>("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [page, setPage] = useState<number>(0);
  const [rowsPerPage, setRowsPerPage] = useState<number>(10);
  const [totalItems, setTotalItems] = useState<number>(0);

  const fetchSettlements = async (pageNum: number, perPage: number) => {
    setFetchStatus("loading");
    try {
      const response = await fetch(
        `/api/paystack/settlements?page=${pageNum + 1}&per_page=${perPage}`
      );
      const data: IApiResponse = await response.json();

      if (!data.status) {
        throw new Error(data.message || "Failed to fetch settlements");
      }

      setSettlements(data.data);
      setTotalItems(data.meta.total);
      setFetchStatus("success");
    } catch (error: unknown) {
      console.error("Error fetching settlements:", error);
      setErrorMessage(
        (error as Error).message || "Failed to fetch settlements"
      );
      setFetchStatus("error");
    }
  };

  useEffect(() => {
    fetchSettlements(page, rowsPerPage);
  }, [page, rowsPerPage]);

  const handleChangePage = (_event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "success";
      case "pending":
        return "warning";
      default:
        return "default";
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
    }).format(amount);
  };

  const renderContent = () => {
    if (fetchStatus === "loading") {
      return (
        <div className="flex justify-center items-center min-h-[400px]">
          <CircularProgress />
        </div>
      );
    }

    if (fetchStatus === "error") {
      return (
        <Alert severity="error" className="m-4">
          {errorMessage}
          <Button
            variant="outlined"
            size="small"
            onClick={() => fetchSettlements(page, rowsPerPage)}
            className="ml-4">
            Retry
          </Button>
        </Alert>
      );
    }

    if (settlements.length === 0) {
      return (
        <div className="text-center py-8">
          <Typography variant="body1" color="text.secondary">
            No settlements found
          </Typography>
        </div>
      );
    }

    return (
      <>
        <TableContainer component={Paper} elevation={0}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>ID</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Amount</TableCell>
                <TableCell>Fees</TableCell>
                <TableCell>Processed</TableCell>
                <TableCell>Settlement Date</TableCell>
                <TableCell>Created At</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {settlements.map((settlement) => (
                <TableRow key={settlement.id} hover>
                  <TableCell>{settlement.id}</TableCell>
                  <TableCell>
                    <Chip
                      label={settlement.status.toUpperCase()}
                      color={getStatusColor(settlement.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {formatCurrency(settlement.total_amount)}
                  </TableCell>
                  <TableCell>{formatCurrency(settlement.total_fees)}</TableCell>
                  <TableCell>
                    {formatCurrency(settlement.total_processed)}
                  </TableCell>
                  <TableCell>
                    {new Date(settlement.settlement_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    {new Date(settlement.createdAt).toLocaleDateString()}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={totalItems}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </>
    );
  };

  const totalPending = settlements.filter((s) => s.status === "pending").length;
  const totalPendingAmount = settlements
    .filter((s) => s.status === "pending")
    .reduce((sum, s) => sum + s.total_amount, 0);

  return (
    <div className="p-6 bg-gray-100 min-h-screen">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-[24px] font-bold text-gray-800 mb-2">
          Settlement Dashboard
        </h1>
        <p className="text-gray-600 mb-8">View all settlement records</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="!shadow-none !rounded-[12px]">
            <CardContent className="flex items-center justify-between">
              <div>
                <Typography variant="body2" color="text.secondary">
                  Pending Settlements
                </Typography>
                <Typography variant="h6" className="font-bold">
                  {totalPending}
                </Typography>
              </div>
              <Calendar className="text-yellow-500 text-4xl" />
            </CardContent>
          </Card>
          <Card className="!shadow-none !rounded-[12px]">
            <CardContent className="flex items-center justify-between">
              <div>
                <Typography variant="body2" color="text.secondary">
                  Pending Amount
                </Typography>
                <Typography variant="h6" className="font-bold">
                  {formatCurrency(totalPendingAmount)}
                </Typography>
              </div>
              <Banknote className="text-blue-500 text-4xl" />
            </CardContent>
          </Card>
          <Card className="!shadow-none !rounded-[12px]">
            <CardContent className="flex items-center justify-between">
              <div>
                <Typography variant="body2" color="text.secondary">
                  Total Settlements
                </Typography>
                <Typography variant="h6" className="font-bold">
                  {totalItems}
                </Typography>
              </div>
              <Banknote className="text-green-500 text-4xl" />
            </CardContent>
          </Card>
        </div>

        <div className="bg-white p-4 rounded-[12px]">
          <CardContent>
            <div className="flex items-center justify-between mb-4">
              <Typography variant="h6" className="font-semibold">
                Settlements
              </Typography>
              <Button
                variant="outlined"
                className="!normal-case !font-semibold"
                onClick={() => fetchSettlements(page, rowsPerPage)}
                disabled={fetchStatus === "loading"}>
                Refresh
              </Button>
            </div>
            {renderContent()}
          </CardContent>
        </div>
      </div>
    </div>
  );
};

export default AdminPayoutPage;
