"use client";

import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Textarea,
} from "@heroui/react";
import { useState } from "react";
import { Pause } from "lucide-react";

interface PauseUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  userName: string;
}

export default function PauseUserModal({
  isOpen,
  onClose,
  onConfirm,
  userName,
}: PauseUserModalProps) {
  const [reason, setReason] = useState("");

  const handleConfirm = () => {
    onConfirm(reason || "No reason provided");
    setReason("");
    onClose();
  };

  const handleClose = () => {
    setReason("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size="md">
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-error to-red-600 p-3 rounded-xl">
              <Pause className="text-white" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold">Pause User</h3>
              <p className="text-sm text-subtitle-text font-normal">
                {userName}
              </p>
            </div>
          </div>
        </ModalHeader>
        <ModalBody>
          <div className="space-y-3">
            <p className="text-sm text-subtitle-text">
              Pausing this user will prevent them from accessing the platform.
              Please provide a reason for this action.
            </p>
            <Textarea
              label="Reason for pausing"
              placeholder="Enter the reason for pausing this user..."
              value={reason}
              onValueChange={setReason}
              minRows={3}
              variant="bordered"
              classNames={{
                input: "resize-y",
              }}
            />
          </div>
        </ModalBody>
        <ModalFooter>
          <Button color="default" variant="light" onPress={handleClose}>
            Cancel
          </Button>
          <Button color="danger" onPress={handleConfirm}>
            Pause User
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
