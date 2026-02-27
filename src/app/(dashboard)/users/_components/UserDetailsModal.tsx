"use client";

import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Chip,
} from "@heroui/react";
import { User } from "@/types/users";
import {
  Mail,
  Phone,
  Calendar,
  Shield,
  CheckCircle2,
  XCircle,
  Pause,
  Clock,
  Wallet,
} from "lucide-react";

interface UserDetailsModalProps {
  user: User | null;
  isOpen: boolean;
  onClose: () => void;
  onToggleAdmin: (userId: string) => void;
  onTogglePause: (userId: string) => void;
  onUpdateBalance: (userId: string) => void;
}

export default function UserDetailsModal({
  user,
  isOpen,
  onClose,
  onToggleAdmin,
  onTogglePause,
  onUpdateBalance,
}: UserDetailsModalProps) {
  if (!user) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="2xl" scrollBehavior="inside">
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-primary to-orange-600 p-3 rounded-xl">
              <Shield className="text-white" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold">
                {user.first_name && user.last_name
                  ? `${user.first_name} ${user.last_name}`
                  : "Unnamed User"}
              </h3>
              <p className="text-sm text-subtitle-text font-normal">
                User Details
              </p>
            </div>
          </div>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-4">
            {/* Email */}
            <div className="flex items-start gap-3 p-3 bg-gray-bg rounded-lg">
              <Mail className="text-primary mt-1" size={20} />
              <div className="flex-1">
                <p className="text-sm text-subtitle-text">Email</p>
                <p className="font-medium">{user.email}</p>
              </div>
            </div>

            {/* Phone */}
            {user.phone_number && (
              <div className="flex items-start gap-3 p-3 bg-gray-bg rounded-lg">
                <Phone className="text-primary mt-1" size={20} />
                <div className="flex-1">
                  <p className="text-sm text-subtitle-text">Phone Number</p>
                  <p className="font-medium">{user.phone_number}</p>
                </div>
              </div>
            )}

            {/* Wallet Balance */}
            <div className="flex items-start gap-3 p-3 bg-gray-bg rounded-lg">
              <Wallet className="text-primary mt-1" size={20} />
              <div className="flex-1">
                <p className="text-sm text-subtitle-text">Wallet Balance</p>
                <p className="font-medium">
                  ₦
                  {(user.wallets
                    ? Array.isArray(user.wallets)
                      ? user.wallets[0]?.balance
                      : user.wallets.balance
                    : 0
                  )?.toLocaleString("en-NG", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  }) || "0.00"}
                </p>
              </div>
            </div>

            {/* Status Chips */}
            <div className="flex flex-wrap gap-2">
              <Chip
                color={user.is_admin ? "warning" : "default"}
                variant="flat"
                startContent={<Shield size={16} />}>
                {user.is_admin ? "Admin" : "User"}
              </Chip>
              <Chip
                color={user.is_paused ? "danger" : "success"}
                variant="flat"
                startContent={
                  user.is_paused ? (
                    <Pause size={16} />
                  ) : (
                    <CheckCircle2 size={16} />
                  )
                }>
                {user.is_paused ? "Paused" : "Active"}
              </Chip>
              <Chip
                color={user.onboarding_complete ? "success" : "default"}
                variant="flat"
                startContent={
                  user.onboarding_complete ? (
                    <CheckCircle2 size={16} />
                  ) : (
                    <XCircle size={16} />
                  )
                }>
                {user.onboarding_complete ? "Onboarded" : "Not Onboarded"}
              </Chip>
            </div>

            {/* Pause Details */}
            {user.is_paused && (
              <div className="p-4 bg-error/10 border border-error/20 rounded-lg space-y-2">
                <div className="flex items-center gap-2 text-error font-semibold">
                  <Pause size={18} />
                  <span>Account Paused</span>
                </div>
                {user.paused_reason && (
                  <div>
                    <p className="text-sm text-subtitle-text">Reason:</p>
                    <p className="text-sm">{user.paused_reason}</p>
                  </div>
                )}
                {user.paused_at && (
                  <div className="flex items-center gap-2 text-sm text-subtitle-text">
                    <Clock size={14} />
                    <span>Paused on {formatDate(user.paused_at)}</span>
                  </div>
                )}
              </div>
            )}

            {/* Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex items-start gap-3 p-3 bg-gray-bg rounded-lg">
                <Calendar className="text-primary mt-1" size={20} />
                <div className="flex-1">
                  <p className="text-sm text-subtitle-text">Created</p>
                  <p className="text-sm font-medium">
                    {formatDate(user.created_at)}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-gray-bg rounded-lg">
                <Calendar className="text-primary mt-1" size={20} />
                <div className="flex-1">
                  <p className="text-sm text-subtitle-text">Last Updated</p>
                  <p className="text-sm font-medium">
                    {formatDate(user.updated_at)}
                  </p>
                </div>
              </div>
            </div>

            {/* User ID */}
            <div className="p-3 bg-gray-bg rounded-lg">
              <p className="text-sm text-subtitle-text mb-1">User ID</p>
              <p className="text-xs font-mono bg-white p-2 rounded border border-gray-border">
                {user.id}
              </p>
            </div>
          </div>
        </ModalBody>
        <ModalFooter className="flex-wrap gap-2">
          <Button
            color={user.is_paused ? "success" : "danger"}
            variant="flat"
            onPress={() => onTogglePause(user.id)}>
            {user.is_paused ? "Unpause User" : "Pause User"}
          </Button>
          <Button
            color={user.is_admin ? "default" : "warning"}
            variant="flat"
            onPress={() => onToggleAdmin(user.id)}>
            {user.is_admin ? "Remove Admin" : "Make Admin"}
          </Button>
          <Button
            color="secondary"
            variant="flat"
            onPress={() => onUpdateBalance(user.id)}>
            Update Balance
          </Button>
          <Button color="primary" onPress={onClose}>
            Close
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
