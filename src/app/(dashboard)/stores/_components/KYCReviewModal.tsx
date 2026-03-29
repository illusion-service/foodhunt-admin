"use client";

import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Textarea,
  Chip,
  Image,
} from "@heroui/react";
import { useState } from "react";
import { FileText, CheckCircle2, XCircle, ExternalLink } from "lucide-react";
import { Restaurant } from "@/types/restaurants";
import { toast } from "sonner";

interface KYCReviewModalProps {
  restaurant: Restaurant | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (restaurantId: string, note: string) => void;
  onReject: (restaurantId: string, note: string) => void;
}

export default function KYCReviewModal({
  restaurant,
  isOpen,
  onClose,
  onApprove,
  onReject,
}: KYCReviewModalProps) {
  const [reviewerNote, setReviewerNote] = useState("");
  const [reviewerNoteError, setReviewerNoteError] = useState("");

  const handleClose = () => {
    setReviewerNote("");
    setReviewerNoteError("");
    onClose();
  };

  const handleApprove = () => {
    if (restaurant) {
      onApprove(restaurant.id, reviewerNote.trim());
      handleClose();
    }
  };

  const handleReject = () => {
    if (restaurant) {
      const trimmedNote = reviewerNote.trim();

      if (!trimmedNote) {
        setReviewerNoteError("Reviewer note is required when rejecting KYC.");
        toast.error("Please add a reviewer note before rejecting KYC.");
        return;
      }

      onReject(restaurant.id, trimmedNote);
      handleClose();
    }
  };

  if (!restaurant) return null;

  const getKycStatusColor = (
    status: string | null
  ): "success" | "warning" | "danger" | "default" => {
    switch (status) {
      case "approved":
        return "success";
      case "pending":
        return "warning";
      case "rejected":
        return "danger";
      default:
        return "default";
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size="2xl"
      scrollBehavior="inside">
      <ModalContent>
        <ModalHeader className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-3 rounded-xl">
              <FileText className="text-white" size={24} />
            </div>
            <div>
              <h3 className="text-xl font-bold">KYC Review</h3>
              <p className="text-sm text-subtitle-text font-normal">
                {restaurant.name}
              </p>
            </div>
          </div>
        </ModalHeader>
        <ModalBody>
          {restaurant.kyc_agreement_signed ? (
            <div className="space-y-4">
              {/* KYC Status */}
              <div className="p-4 bg-gray-bg rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-sm text-subtitle-text">
                    Current KYC Status
                  </p>
                  <Chip
                    color={getKycStatusColor(restaurant.kyc_status)}
                    variant="flat"
                    size="sm">
                    {restaurant.kyc_status || "Not Submitted"}
                  </Chip>
                </div>
                {restaurant.kyc_agreement_signed_at && (
                  <p className="text-xs text-subtitle-text">
                    Agreement signed on{" "}
                    {new Date(
                      restaurant.kyc_agreement_signed_at
                    ).toLocaleDateString()}
                  </p>
                )}
              </div>

              {/* Owner Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="p-3 bg-gray-bg rounded-lg">
                  <p className="text-sm text-subtitle-text">Owner Name</p>
                  <p className="font-medium">
                    {restaurant.owner_name || "Not provided"}
                  </p>
                </div>
                <div className="p-3 bg-gray-bg rounded-lg">
                  <p className="text-sm text-subtitle-text">Owner Email</p>
                  <p className="font-medium">
                    {restaurant.owner_email || "Not provided"}
                  </p>
                </div>
              </div>

              {/* National ID Document */}
              {restaurant.owner_national_id_url && (
                <div className="p-4 bg-gray-bg rounded-lg">
                  <p className="text-sm text-subtitle-text mb-3">
                    National ID Document
                  </p>
                  <div className="space-y-3">
                    <Image
                      src={restaurant.owner_national_id_url}
                      alt="National ID"
                      className="w-full max-h-64 object-contain rounded-lg border border-gray-border"
                    />
                    <Button
                      as="a"
                      href={restaurant.owner_national_id_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      color="primary"
                      variant="flat"
                      size="sm"
                      startContent={<ExternalLink size={16} />}>
                      Open in New Tab
                    </Button>
                  </div>
                </div>
              )}

              {/* Previous Review */}
              {restaurant.kyc_reviewer_note && (
                <div className="p-4 bg-warning/10 border border-warning/20 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <FileText size={16} className="text-warning" />
                    <p className="font-semibold text-warning">
                      Previous Review Note
                    </p>
                  </div>
                  <p className="text-sm">{restaurant.kyc_reviewer_note}</p>
                  {restaurant.kyc_last_reviewed_at && (
                    <p className="text-xs text-subtitle-text mt-2">
                      Reviewed on{" "}
                      {new Date(
                        restaurant.kyc_last_reviewed_at
                      ).toLocaleDateString()}
                    </p>
                  )}
                </div>
              )}

              {/* Review Note Input */}
              {restaurant.kyc_status === "pending" && (
                <div className="space-y-3">
                  <Textarea
                    label="Reviewer Note"
                    placeholder="Add your review notes here... (required for rejection)"
                    value={reviewerNote}
                    onValueChange={(value) => {
                      setReviewerNote(value);
                      if (reviewerNoteError) {
                        setReviewerNoteError("");
                      }
                    }}
                    minRows={3}
                    variant="bordered"
                    isInvalid={!!reviewerNoteError}
                    errorMessage={reviewerNoteError}
                  />
                  <p className="text-xs text-subtitle-text">
                    This note is saved with the review decision and shown to the store.
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <XCircle className="text-gray-400 mb-4" size={64} />
              <h3 className="text-xl font-semibold text-body-text mb-2">
                No KYC Information
              </h3>
              <p className="text-subtitle-text text-sm text-center">
                This restaurant has not submitted KYC information yet.
              </p>
            </div>
          )}
        </ModalBody>
        <ModalFooter className="flex-wrap gap-2">
          {restaurant.kyc_agreement_signed &&
          restaurant.kyc_status === "pending" ? (
            <>
              <Button color="default" variant="light" onPress={handleClose}>
                Cancel
              </Button>
              <Button
                color="danger"
                variant="flat"
                startContent={<XCircle size={16} />}
                onPress={handleReject}>
                Reject KYC
              </Button>
              <Button
                color="success"
                startContent={<CheckCircle2 size={16} />}
                onPress={handleApprove}>
                Approve KYC
              </Button>
            </>
          ) : (
            <Button color="primary" onPress={handleClose}>
              Close
            </Button>
          )}
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}
