"use client";

import { useState } from "react";
import {
  AlertCircle,
  Send,
  Users as UsersIcon,
  Globe,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { NotificationPayload, NotificationTargetType } from "@/types";
import { UserSelector } from "./UserSelector";
import { NotificationPreview } from "./NotificationPreview";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from "@mui/material";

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
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex items-start gap-3">
        <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
        <div className="flex-1">
          <p className="text-sm text-blue-900 font-medium">
            Notification Guidelines
          </p>
          <p className="text-sm text-blue-700 mt-1">
            Keep your message clear and concise. Notifications are most
            effective when they&apos;re actionable and relevant.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Form Section */}
        <div className="space-y-5">
          {/* Title Input */}
          <div>
            <label className="block text-sm font-semibold text-label-text mb-2">
              Notification Title <span className="text-error">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors({ ...errors, title: undefined });
              }}
              placeholder="e.g., New Feature Available!"
              maxLength={100}
              className={`w-full px-4 py-3 rounded-xl border ${
                errors.title
                  ? "border-error focus:ring-error"
                  : "border-gray-border focus:ring-primary"
              } focus:outline-none focus:ring-2 transition-all`}
            />
            <div className="flex justify-between items-center mt-2">
              {errors.title ? (
                <span className="text-xs text-error">{errors.title}</span>
              ) : (
                <span className="text-xs text-subtitle-text">
                  Keep it short and attention-grabbing
                </span>
              )}
              <span
                className={`text-xs ${
                  title.length > 100 ? "text-error" : "text-subtitle-text"
                }`}>
                {title.length}/100
              </span>
            </div>
          </div>

          {/* Body Textarea */}
          <div>
            <label className="block text-sm font-semibold text-label-text mb-2">
              Message <span className="text-error">*</span>
            </label>
            <textarea
              value={body}
              onChange={(e) => {
                setBody(e.target.value);
                if (errors.body) setErrors({ ...errors, body: undefined });
              }}
              placeholder="Write your notification message here..."
              maxLength={500}
              rows={5}
              className={`w-full px-4 py-3 rounded-xl border ${
                errors.body
                  ? "border-error focus:ring-error"
                  : "border-gray-border focus:ring-primary"
              } focus:outline-none focus:ring-2 transition-all resize-none`}
            />
            <div className="flex justify-between items-center mt-2">
              {errors.body ? (
                <span className="text-xs text-error">{errors.body}</span>
              ) : (
                <span className="text-xs text-subtitle-text">
                  Provide clear and actionable information
                </span>
              )}
              <span
                className={`text-xs ${
                  body.length > 500 ? "text-error" : "text-subtitle-text"
                }`}>
                {body.length}/500
              </span>
            </div>
          </div>

          {/* Target Type Selection */}
          <div>
            <label className="block text-sm font-semibold text-label-text mb-3">
              Send To <span className="text-error">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setTargetType("ALL")}
                className={`p-4 rounded-xl border-2 transition-all duration-300 flex flex-col items-center gap-2 ${
                  targetType === "ALL"
                    ? "border-primary bg-orange-50 shadow-md"
                    : "border-gray-border hover:border-gray-400 hover:shadow-sm"
                }`}>
                <div
                  className={`p-2 rounded-lg ${
                    targetType === "ALL"
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}>
                  <Globe size={24} />
                </div>
                <span
                  className={`font-semibold ${
                    targetType === "ALL" ? "text-primary" : "text-label-text"
                  }`}>
                  All Users
                </span>
              </button>

              <button
                type="button"
                onClick={() => setTargetType("SPECIFIC")}
                className={`p-4 rounded-xl border-2 transition-all duration-300 flex flex-col items-center gap-2 ${
                  targetType === "SPECIFIC"
                    ? "border-primary bg-orange-50 shadow-md"
                    : "border-gray-border hover:border-gray-400 hover:shadow-sm"
                }`}>
                <div
                  className={`p-2 rounded-lg ${
                    targetType === "SPECIFIC"
                      ? "bg-primary text-white"
                      : "bg-gray-100 text-gray-600"
                  }`}>
                  <UsersIcon size={24} />
                </div>
                <span
                  className={`font-semibold ${
                    targetType === "SPECIFIC"
                      ? "text-primary"
                      : "text-label-text"
                  }`}>
                  Specific Users
                </span>
              </button>
            </div>
          </div>

          {/* User Selector */}
          {targetType === "SPECIFIC" && (
            <UserSelector
              selectedUserIds={selectedUserIds}
              onSelectionChange={setSelectedUserIds}
            />
          )}

          {/* Submit Button */}
          <button
            onClick={handleSubmit}
            disabled={sending}
            className="w-full bg-gradient-to-r from-primary to-orange-600 text-white font-semibold py-4 px-6 rounded-xl hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group">
            {sending ? (
              <>
                <Loader2 className="animate-spin" size={20} />
                Sending...
              </>
            ) : (
              <>
                <Send
                  size={20}
                  className="group-hover:translate-x-1 transition-transform"
                />
                Send Notification
              </>
            )}
          </button>
        </div>

        {/* Preview Section */}
        <div className="lg:sticky lg:top-6 h-fit">
          <NotificationPreview title={title} body={body} />
        </div>
      </div>

      {/* Confirmation Dialog */}
      <Dialog
        open={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}>
        <DialogTitle>Confirm Send Notification</DialogTitle>
        <DialogContent>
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
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <p className="font-semibold text-sm text-label-text">{title}</p>
            <p className="text-sm text-subtitle-text mt-1">{body}</p>
          </div>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowConfirmDialog(false)}>Cancel</Button>
          <Button
            onClick={handleConfirmSend}
            variant="contained"
            style={{ backgroundColor: "#FF7916" }}>
            Confirm Send
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
}
