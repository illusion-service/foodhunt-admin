"use client";

import { useState } from "react";
import {
  AlertCircle,
  Send,
  Users as UsersIcon,
  Store as StoreIcon,
  Globe,
} from "lucide-react";
import { toast } from "sonner";
import { EmailPayload, EmailTargetType } from "@/types";
import { UserSelector } from "./UserSelector";
import { StoreSelector } from "./StoreSelector";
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

interface SendEmailFormProps {
  onSuccess: () => void;
}

export function SendEmailForm({ onSuccess }: SendEmailFormProps) {
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [targetType, setTargetType] = useState<EmailTargetType>("ALL_USERS");
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
  const [selectedStoreIds, setSelectedStoreIds] = useState<string[]>([]);
  const [sending, setSending] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [errors, setErrors] = useState<{ subject?: string; body?: string }>({});

  const validateForm = (): boolean => {
    const newErrors: { subject?: string; body?: string } = {};

    if (!subject.trim()) {
      newErrors.subject = "Subject is required";
    } else if (subject.length > 150) {
      newErrors.subject = "Subject must be 150 characters or less";
    }

    if (!body.trim()) {
      newErrors.body = "Message is required";
    } else if (body.length > 5000) {
      newErrors.body = "Message must be 5000 characters or less";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }

    if (targetType === "SPECIFIC_USERS" && selectedUserIds.length === 0) {
      toast.error("Please select at least one user");
      return;
    }

    if (targetType === "SPECIFIC_STORES" && selectedStoreIds.length === 0) {
      toast.error("Please select at least one store");
      return;
    }

    setShowConfirmDialog(true);
  };

  const getTargetCount = () => {
    switch (targetType) {
      case "ALL_USERS":
        return "all users";
      case "ALL_STORES":
        return "all stores";
      case "SPECIFIC_USERS":
        return `${selectedUserIds.length} user${selectedUserIds.length !== 1 ? "s" : ""}`;
      case "SPECIFIC_STORES":
        return `${selectedStoreIds.length} store${selectedStoreIds.length !== 1 ? "s" : ""}`;
      default:
        return "";
    }
  };

  const handleConfirmSend = async () => {
    setShowConfirmDialog(false);
    setSending(true);

    try {
      const payload: EmailPayload = {
        subject: subject.trim(),
        body: body.trim(),
        targetType,
        targetUserIds:
          targetType === "SPECIFIC_USERS" ? selectedUserIds : undefined,
        targetStoreIds:
          targetType === "SPECIFIC_STORES" ? selectedStoreIds : undefined,
      };

      const res = await fetch("/api/admin/email/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (res.ok) {
        toast.success("Emails sent successfully!", {
          description: `Sent to ${data.sentCount} recipient${data.sentCount !== 1 ? "s" : ""}`,
        });

        // Reset form
        setSubject("");
        setBody("");
        setTargetType("ALL_USERS");
        setSelectedUserIds([]);
        setSelectedStoreIds([]);
        setErrors({});

        onSuccess();
      } else {
        toast.error(data.error || "Failed to send emails");
      }
    } catch (error) {
      toast.error("Error sending emails");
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
              Email Guidelines
            </p>
            <p className="text-sm text-blue-700 mt-1">
              Emails are sent using your configured email service. Make sure
              your message is clear, professional, and relevant to the
              recipients.
            </p>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Section */}
        <div className="space-y-5">
          {/* Subject Input */}
          <Input
            label="Email Subject"
            placeholder="e.g., Important Update from FoodHunt"
            value={subject}
            onValueChange={(value) => {
              setSubject(value);
              if (errors.subject) setErrors({ ...errors, subject: undefined });
            }}
            maxLength={150}
            isRequired
            isInvalid={!!errors.subject}
            errorMessage={errors.subject}
            description={!errors.subject && "Keep it concise and descriptive"}
            variant="bordered"
            classNames={{
              label: "text-label-text font-semibold",
              input: "text-body-text",
            }}
            endContent={
              <span
                className={`text-xs ${
                  subject.length > 150 ? "text-error" : "text-subtitle-text"
                }`}>
                {subject.length}/150
              </span>
            }
          />

          {/* Body Textarea */}
          <Textarea
            label="Email Body"
            placeholder="Write your email message here..."
            value={body}
            onValueChange={(value) => {
              setBody(value);
              if (errors.body) setErrors({ ...errors, body: undefined });
            }}
            maxLength={5000}
            minRows={8}
            isRequired
            isInvalid={!!errors.body}
            errorMessage={errors.body}
            description={
              !errors.body && "Provide clear and professional content"
            }
            variant="bordered"
            classNames={{
              label: "text-label-text font-semibold",
              input: "text-body-text",
            }}
            endContent={
              <span
                className={`text-xs ${
                  body.length > 5000 ? "text-error" : "text-subtitle-text"
                }`}>
                {body.length}/5000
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
              onValueChange={(value) => setTargetType(value as EmailTargetType)}
              classNames={{
                wrapper: "gap-3",
              }}>
              <div className="grid grid-cols-2 gap-3">
                <Radio
                  value="ALL_USERS"
                  classNames={{
                    base: "max-w-none m-0 bg-content1 hover:bg-content2 items-center justify-between flex-row-reverse cursor-pointer rounded-xl border-2 border-gray-border data-[selected=true]:border-primary p-4 transition-all",
                    labelWrapper: "ml-0",
                  }}>
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        targetType === "ALL_USERS"
                          ? "bg-primary text-white"
                          : "bg-gray-100 text-gray-600"
                      }`}>
                      <Globe size={20} />
                    </div>
                    <span className="font-semibold">All Users</span>
                  </div>
                </Radio>
                <Radio
                  value="ALL_STORES"
                  classNames={{
                    base: "max-w-none m-0 bg-content1 hover:bg-content2 items-center justify-between flex-row-reverse cursor-pointer rounded-xl border-2 border-gray-border data-[selected=true]:border-primary p-4 transition-all",
                    labelWrapper: "ml-0",
                  }}>
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        targetType === "ALL_STORES"
                          ? "bg-primary text-white"
                          : "bg-gray-100 text-gray-600"
                      }`}>
                      <StoreIcon size={20} />
                    </div>
                    <span className="font-semibold">All Stores</span>
                  </div>
                </Radio>
                <Radio
                  value="SPECIFIC_USERS"
                  classNames={{
                    base: "max-w-none m-0 bg-content1 hover:bg-content2 items-center justify-between flex-row-reverse cursor-pointer rounded-xl border-2 border-gray-border data-[selected=true]:border-primary p-4 transition-all",
                    labelWrapper: "ml-0",
                  }}>
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        targetType === "SPECIFIC_USERS"
                          ? "bg-primary text-white"
                          : "bg-gray-100 text-gray-600"
                      }`}>
                      <UsersIcon size={20} />
                    </div>
                    <span className="font-semibold">Select Users</span>
                  </div>
                </Radio>
                <Radio
                  value="SPECIFIC_STORES"
                  classNames={{
                    base: "max-w-none m-0 bg-content1 hover:bg-content2 items-center justify-between flex-row-reverse cursor-pointer rounded-xl border-2 border-gray-border data-[selected=true]:border-primary p-4 transition-all",
                    labelWrapper: "ml-0",
                  }}>
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        targetType === "SPECIFIC_STORES"
                          ? "bg-primary text-white"
                          : "bg-gray-100 text-gray-600"
                      }`}>
                      <StoreIcon size={20} />
                    </div>
                    <span className="font-semibold">Select Stores</span>
                  </div>
                </Radio>
              </div>
            </RadioGroup>
          </div>

          {/* User/Store Selector */}
          {targetType === "SPECIFIC_USERS" && (
            <UserSelector
              selectedUserIds={selectedUserIds}
              onSelectionChange={setSelectedUserIds}
            />
          )}
          {targetType === "SPECIFIC_STORES" && (
            <StoreSelector
              selectedStoreIds={selectedStoreIds}
              onSelectionChange={setSelectedStoreIds}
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
            {sending ? "Sending..." : "Send Email"}
          </Button>
        </div>

        {/* Preview Section */}
        <div className="lg:sticky lg:top-6 h-fit">
          <div className="bg-gray-bg rounded-2xl p-6">
            <h3 className="text-lg font-semibold text-body-text mb-4">
              Email Preview
            </h3>
            <div className="bg-white rounded-xl shadow-sm p-6 space-y-4">
              <div className="border-b border-gray-border pb-4">
                <p className="text-sm text-subtitle-text">Subject:</p>
                <p className="font-medium text-body-text">
                  {subject || "Your email subject will appear here"}
                </p>
              </div>
              <div>
                <p className="text-sm text-subtitle-text mb-2">Body:</p>
                <p className="text-body-text whitespace-pre-wrap">
                  {body || "Your email content will appear here..."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      <Modal
        isOpen={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}>
        <ModalContent>
          <ModalHeader>Confirm Send Email</ModalHeader>
          <ModalBody>
            <p className="text-subtitle-text">
              Are you sure you want to send this email to{" "}
              <strong>{getTargetCount()}</strong>?
            </p>
            <div className="mt-4 p-4 bg-gray-bg rounded-lg">
              <p className="font-semibold text-sm text-label-text">{subject}</p>
              <p className="text-sm text-subtitle-text mt-1 line-clamp-3">
                {body}
              </p>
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
