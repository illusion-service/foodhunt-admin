"use client";

import { useState } from "react";
import { AlertCircle, Send, Users as UsersIcon, Globe } from "lucide-react";
import { toast } from "sonner";
import { NotificationPayload, NotificationTargetType } from "@/types";
import { UserSelector } from "./UserSelector";
import { NotificationPreview } from "./NotificationPreview";
import {
  Modal,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
  Button,
  Input,
  Textarea,
  RadioGroup,
  Radio,
  Card,
  CardBody,
} from "@heroui/react";

interface SendNotificationFormProps {
  onSuccess: () => void;
}

export function SendNotificationForm({ onSuccess }: SendNotificationFormProps) {
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [targetType, setTargetType] = useState<NotificationTargetType>("ALL");
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [errors, setErrors] = useState<{ title?: string; body?: string }>({});

  const validateForm = (): boolean => {
    const newErrors: { title?: string; body?: string } = {};

    if (!title.trim()) {
      newErrors.title = "Title is required";
    } else if (title.length > 100) {
      newErrors.title = "Title must be 100 characters or less";
    }

    if (!body.trim()) {
      newErrors.body = "Message is required";
    } else if (body.length > 500) {
      newErrors.body = "Message must be 500 characters or less";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    if (targetType === "SPECIFIC" && selectedUserIds.length === 0) {
      toast.error("Please select at least one user");
      return;
    }

    setShowConfirmDialog(true);
  };

  const handleConfirmSend = async () => {
    setShowConfirmDialog(false);
    setSending(true);

    try {
      const payload: NotificationPayload = {
        title: title.trim(),
        body: body.trim(),
        targetType,
        targetUserIds: targetType === "SPECIFIC" ? selectedUserIds : undefined,
      };

      const res = await fetch("/api/admin/notifications/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Notification sent successfully!", {
          description: `Sent to ${data.notification.sent_count} user${
            data.notification.sent_count !== 1 ? "s" : ""
          }`,
        });

        // Reset form
        setTitle("");
        setBody("");
        setTargetType("ALL");
        setSelectedUserIds([]);
        setErrors({});

        onSuccess();
      } else {
        toast.error(data.error || "Failed to send notification");
      }
    } catch (error) {
      toast.error("Error sending notification");
      console.error(error);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Alert Info */}
      <Card className="bg-blue-50 border-blue-200">
        <CardBody className="flex flex-row items-start gap-3 p-4">
          <AlertCircle
            className="text-blue-600 flex-shrink-0 mt-0.5"
            size={20}
          />
          <div className="flex-1">
            <p className="text-sm text-blue-900 font-medium">
              Notification Guidelines
            </p>
            <p className="text-sm text-blue-700 mt-1">
              Keep your message clear and concise. Notifications are most
              effective when they&apos;re actionable and relevant.
            </p>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Section */}
        <div className="space-y-5">
          {/* Title Input */}
          <Input
            label="Notification Title"
            placeholder="e.g., New Feature Available!"
            value={title}
            onValueChange={(value) => {
              setTitle(value);
              if (errors.title) setErrors({ ...errors, title: undefined });
            }}
            maxLength={100}
            isRequired
            isInvalid={!!errors.title}
            errorMessage={errors.title}
            description={
              !errors.title && "Keep it short and attention-grabbing"
            }
            variant="bordered"
            classNames={{
              label: "text-label-text font-semibold",
              input: "text-body-text",
            }}
            endContent={
              <span
                className={`text-xs ${
                  title.length > 100 ? "text-error" : "text-subtitle-text"
                }`}>
                {title.length}/100
              </span>
            }
          />

          {/* Body Textarea */}
          <Textarea
            label="Message"
            placeholder="Write your notification message here..."
            value={body}
            onValueChange={(value) => {
              setBody(value);
              if (errors.body) setErrors({ ...errors, body: undefined });
            }}
            maxLength={500}
            minRows={5}
            isRequired
            isInvalid={!!errors.body}
            errorMessage={errors.body}
            description={
              !errors.body && "Provide clear and actionable information"
            }
            variant="bordered"
            classNames={{
              label: "text-label-text font-semibold",
              input: "text-body-text",
            }}
            endContent={
              <span
                className={`text-xs ${
                  body.length > 500 ? "text-error" : "text-subtitle-text"
                }`}>
                {body.length}/500
              </span>
            }
          />

          {/* Target Type Selection */}
          <div>
            <label className="block text-sm font-semibold text-label-text mb-3">
              Send To <span className="text-error">*</span>
            </label>
            <RadioGroup
              value={targetType}
              onValueChange={(value) =>
                setTargetType(value as NotificationTargetType)
              }
              orientation="horizontal"
              classNames={{
                wrapper: "gap-3",
              }}>
              <Radio
                value="ALL"
                description="Send to all registered users"
                classNames={{
                  base: "flex-1 max-w-none m-0 bg-content1 hover:bg-content2 items-center justify-between flex-row-reverse cursor-pointer rounded-xl border-2 border-gray-border data-[selected=true]:border-primary p-4 transition-all",
                  labelWrapper: "ml-0",
                }}>
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${
                      targetType === "ALL"
                        ? "bg-primary text-white"
                        : "bg-gray-100 text-gray-600"
                    }`}>
                    <Globe size={20} />
                  </div>
                  <span className="font-semibold">All Users</span>
                </div>
              </Radio>
              <Radio
                value="SPECIFIC"
                description="Select specific users to notify"
                classNames={{
                  base: "flex-1 max-w-none m-0 bg-content1 hover:bg-content2 items-center justify-between flex-row-reverse cursor-pointer rounded-xl border-2 border-gray-border data-[selected=true]:border-primary p-4 transition-all",
                  labelWrapper: "ml-0",
                }}>
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg ${
                      targetType === "SPECIFIC"
                        ? "bg-primary text-white"
                        : "bg-gray-100 text-gray-600"
                    }`}>
                    <UsersIcon size={20} />
                  </div>
                  <span className="font-semibold">Specific Users</span>
                </div>
              </Radio>
            </RadioGroup>
          </div>

          {/* User Selector */}
          {targetType === "SPECIFIC" && (
            <UserSelector
              selectedUserIds={selectedUserIds}
              onSelectionChange={setSelectedUserIds}
            />
          )}

          {/* Submit Button */}
          <Button
            color="primary"
            size="lg"
            onPress={handleSubmit}
            isLoading={sending}
            isDisabled={sending}
            startContent={!sending && <Send size={20} />}
            className="w-full font-semibold">
            {sending ? "Sending..." : "Send Notification"}
          </Button>
        </div>

        {/* Preview Section */}
        <div className="lg:sticky lg:top-6 h-fit">
          <NotificationPreview title={title} body={body} />
        </div>
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}>
        <ModalContent>
          <ModalHeader>Confirm Send Notification</ModalHeader>
          <ModalBody>
            <p className="text-subtitle-text">
              Are you sure you want to send this notification to{" "}
              <strong>
                {targetType === "ALL"
                  ? "all users"
                  : `${selectedUserIds.length} selected user${
                      selectedUserIds.length !== 1 ? "s" : ""
                    }`}
              </strong>
              ?
            </p>
            <div className="mt-4 p-4 bg-gray-bg rounded-lg">
              <p className="font-semibold text-sm text-label-text">{title}</p>
              <p className="text-sm text-subtitle-text mt-1">{body}</p>
            </div>
          </ModalBody>
          <ModalFooter>
            <Button variant="light" onPress={() => setShowConfirmDialog(false)}>
              Cancel
            </Button>
            <Button color="primary" onPress={handleConfirmSend}>
              Confirm Send
            </Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </div>
  );
}
