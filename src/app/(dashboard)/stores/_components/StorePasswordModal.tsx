"use client";

import { CheckCircle2, Copy, KeyRound, RefreshCw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { Restaurant } from '@/types/restaurants';
import {
    Button, Input, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, Tab, Tabs
} from '@heroui/react';

type PasswordAction = "change" | "reset";

interface PasswordSubmitResult {
  temporaryPassword?: string;
}

interface StorePasswordModalProps {
  restaurant: Restaurant | null;
  isOpen: boolean;
  onClose: () => void;
  initialAction?: PasswordAction;
  onSubmit: (
    action: PasswordAction,
    password?: string
  ) => Promise<PasswordSubmitResult>;
}

export default function StorePasswordModal({
  restaurant,
  isOpen,
  onClose,
  initialAction = "change",
  onSubmit,
}: StorePasswordModalProps) {
  const [action, setAction] = useState<PasswordAction>(initialAction);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setAction(initialAction);
      setPassword("");
      setConfirmPassword("");
      setTemporaryPassword(null);
      setError("");
    }
  }, [isOpen, initialAction]);

  const handleCopyTemporaryPassword = async () => {
    if (!temporaryPassword) {
      return;
    }

    try {
      await navigator.clipboard.writeText(temporaryPassword);
      toast.success("Temporary password copied");
    } catch {
      toast.error("Failed to copy temporary password");
    }
  };

  const handleSubmit = async () => {
    if (!restaurant) {
      return;
    }

    const trimmedPassword = password.trim();

    if (action === "change" && !trimmedPassword) {
      setError("Password is required for change action");
      return;
    }

    if (trimmedPassword && trimmedPassword !== confirmPassword.trim()) {
      setError("Passwords do not match");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const result = await onSubmit(action, trimmedPassword || undefined);
      setTemporaryPassword(result.temporaryPassword || null);

      if (!result.temporaryPassword) {
        onClose();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setPassword("");
    setConfirmPassword("");
    setTemporaryPassword(null);
    setError("");
    onClose();
  };

  if (!restaurant) {
    return null;
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-amber-500 to-orange-600 p-3 rounded-xl">
              <KeyRound className="text-white" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold">Store Password</h3>
              <p className="text-sm text-subtitle-text font-normal">
                {restaurant.name}
              </p>
            </div>
          </div>
        </ModalHeader>

        <ModalBody>
          <div className="space-y-4">
            <Tabs
              selectedKey={action}
              onSelectionChange={(key) => {
                setAction(key as PasswordAction);
                setPassword("");
                setConfirmPassword("");
                setTemporaryPassword(null);
                setError("");
              }}>
              <Tab
                key="change"
                title={
                  <div className="flex items-center gap-2">
                    <KeyRound size={14} />
                    <span>Change</span>
                  </div>
                }
              />
              <Tab
                key="reset"
                title={
                  <div className="flex items-center gap-2">
                    <RefreshCw size={14} />
                    <span>Reset</span>
                  </div>
                }
              />
            </Tabs>

            <p className="text-sm text-subtitle-text">
              {action === "change"
                ? "Set a new password for this store owner account."
                : "Reset the store owner password. Leave password blank to auto-generate a temporary password."}
            </p>

            <Input
              label="New password"
              placeholder={
                action === "reset"
                  ? "Optional for reset (auto-generate if empty)"
                  : "Enter new password"
              }
              type="password"
              value={password}
              onValueChange={(value) => {
                setPassword(value);
                setError("");
              }}
              variant="bordered"
            />

            <Input
              label="Confirm password"
              placeholder="Re-enter password"
              type="password"
              value={confirmPassword}
              onValueChange={(value) => {
                setConfirmPassword(value);
                setError("");
              }}
                variant="bordered"
            />

            {error && <p className="text-sm text-danger">{error}</p>}

            {temporaryPassword && (
              <div className="rounded-lg border border-success/30 bg-success/10 p-3 space-y-3">
                <div className="flex items-center gap-2 text-success text-sm font-medium">
                  <CheckCircle2 size={16} />
                  Temporary password generated
                </div>
                <Input
                  label="Temporary password"
                  value={temporaryPassword}
                  isReadOnly
                  variant="faded"
                />
                <Button
                  color="success"
                  variant="flat"
                  onPress={handleCopyTemporaryPassword}
                  startContent={<Copy size={16} />}>
                  Copy password
                </Button>
              </div>
            )}
          </div>
        </ModalBody>

        <ModalFooter>
          <Button
            color="default"
            variant="light"
            onPress={handleClose}
            isDisabled={loading}>
            Close
          </Button>
          <Button
            color="warning"
            onPress={handleSubmit}
            isLoading={loading}
            startContent={!loading ? <KeyRound size={16} /> : undefined}>
            {action === "reset" ? "Reset Password" : "Change Password"}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
