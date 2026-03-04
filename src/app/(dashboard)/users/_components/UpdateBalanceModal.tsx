"use client";

import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Textarea,
} from "@heroui/react";
import { useState } from "react";
import { Wallet } from "lucide-react";

interface UpdateBalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (
    amount: number,
    note: string,
    action: "credit" | "debit",
  ) => Promise<void>;
  userName: string;
  currentBalance: number;
}

export default function UpdateBalanceModal({
  isOpen,
  onClose,
  onConfirm,
  userName,
  currentBalance,
}: UpdateBalanceModalProps) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [action, setAction] = useState<"credit" | "debit">("credit");
  const [loading, setLoading] = useState(false);
  const [amountError, setAmountError] = useState("");

  const handleConfirm = async () => {
    const parsed = parseFloat(amount);
    if (!amount || isNaN(parsed) || parsed <= 0) {
      setAmountError("Please enter a valid positive amount.");
      return;
    }

    setAmountError("");
    setLoading(true);
    try {
      await onConfirm(
        parsed,
        note || "Manual balance adjustment by admin",
        action,
      );
      handleClose();
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setAmount("");
    setNote("");
    setAction("credit");
    setAmountError("");
    onClose();
  };

  const formatBalance = (val: number) =>
    `₦${(val || 0).toLocaleString("en-NG", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const previewBalance =
    amount && !isNaN(parseFloat(amount)) && parseFloat(amount) > 0
      ? action === "credit"
        ? currentBalance + parseFloat(amount)
        : currentBalance - parseFloat(amount)
      : null;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-purple-500 to-purple-700 p-3 rounded-xl">
              <Wallet className="text-white" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold">Update Wallet Balance</h3>
              <p className="text-sm text-subtitle-text font-normal">
                {userName}
              </p>
            </div>
          </div>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-4">
            {/* Current balance */}
            <div className="flex items-center justify-between p-3 bg-gray-bg rounded-lg">
              <span className="text-sm text-subtitle-text">
                Current Balance
              </span>
              <span className="font-semibold">
                {formatBalance(currentBalance)}
              </span>
            </div>

            {/* Action Selection */}
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Action</span>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="balanceAction"
                    value="credit"
                    checked={action === "credit"}
                    onChange={() => setAction("credit")}
                    className="accent-purple-600"
                  />
                  <span className="text-sm">Credit (Add Funds)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="balanceAction"
                    value="debit"
                    checked={action === "debit"}
                    onChange={() => setAction("debit")}
                    className="accent-purple-600"
                  />
                  <span className="text-sm">Debit (Remove Funds)</span>
                </label>
              </div>
            </div>

            <p className="text-sm text-subtitle-text">
              Enter the amount to{" "}
              <strong>{action === "credit" ? "add to" : "deduct from"}</strong>{" "}
              this user&apos;s wallet.
            </p>

            {/* Amount input */}
            <Input
              label={`Amount to ${action === "credit" ? "Credit" : "Debit"} (₦)`}
              placeholder="e.g. 5000"
              type="number"
              min="0"
              step="0.01"
              value={amount}
              onValueChange={(v) => {
                setAmount(v);
                setAmountError("");
              }}
              variant="bordered"
              startContent={
                <span className="text-subtitle-text text-sm">₦</span>
              }
              isInvalid={!!amountError}
              errorMessage={amountError}
            />

            {/* Preview */}
            {previewBalance !== null && (
              <div
                className={`flex items-center justify-between p-3 border rounded-lg ${
                  action === "credit"
                    ? "bg-purple-50 border-purple-200 text-purple-700"
                    : "bg-red-50 border-red-200 text-red-700"
                }`}>
                <span className="text-sm">New Balance</span>
                <span className="font-semibold">
                  {formatBalance(previewBalance)}
                </span>
              </div>
            )}

            {/* Note */}
            <Textarea
              label="Admin Note (optional)"
              placeholder="Reason for manual adjustment, e.g. user funded wallet via transfer but balance didn't update..."
              value={note}
              onValueChange={setNote}
              minRows={3}
              variant="bordered"
              classNames={{ input: "resize-y" }}
            />
          </div>
        </ModalBody>
        <ModalFooter>
          <Button
            color="default"
            variant="light"
            onPress={handleClose}
            isDisabled={loading}>
            Cancel
          </Button>
          <Button
            color={action === "credit" ? "secondary" : "danger"}
            onPress={handleConfirm}
            isLoading={loading}
            startContent={!loading ? <Wallet size={16} /> : undefined}>
            {action === "credit" ? "Credit Balance" : "Debit Balance"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
