"use client";

import { Bell, Smartphone } from "lucide-react";

interface NotificationPreviewProps {
  title: string;
  body: string;
}

export function NotificationPreview({ title, body }: NotificationPreviewProps) {
  const now = new Date();
  const timeString = now.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Smartphone className="text-primary" size={20} />
        <h3 className="text-lg font-semibold text-label-text">
          Notification Preview
        </h3>
      </div>

      {/* Phone Mockup */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-[3rem] p-4 shadow-2xl max-w-[375px]">
        <div className="bg-white rounded-[2.5rem] overflow-hidden shadow-inner">
          {/* Phone Screen */}
          <div className="relative bg-gradient-to-b from-gray-50 to-gray-100 min-h-[600px] p-6">
            {/* Status Bar */}
            <div className="flex items-center justify-between text-xs font-medium text-gray-900 mb-6">
              <span>{timeString}</span>
              <div className="flex items-center gap-1">
                <div className="w-4 h-3 border border-gray-900 rounded-sm">
                  <div className="w-full h-full bg-gray-900"></div>
                </div>
              </div>
            </div>

            {/* Notification Card */}
            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden animate-slide-down">
              <div className="p-4">
                <div className="flex items-start gap-3">
                  {/* App Icon */}
                  <div className="w-10 h-10 bg-gradient-to-br from-primary to-orange-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-md">
                    <Bell className="text-white" size={20} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-bold text-gray-900 text-sm">
                        FoodHunt
                      </p>
                      <p className="text-xs text-gray-500">now</p>
                    </div>

                    {/* Title */}
                    <p className="font-semibold text-gray-900 text-sm mb-1 leading-snug">
                      {title || "Your notification title"}
                    </p>

                    {/* Body */}
                    <p className="text-gray-600 text-sm leading-relaxed">
                      {body || "Your notification message will appear here..."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Hint */}
              <div className="bg-gray-50 px-4 py-2 border-t border-gray-100">
                <p className="text-xs text-gray-500 text-center">
                  Tap to open app
                </p>
              </div>
            </div>

            {/* Placeholder Content */}
            <div className="mt-8 space-y-3 opacity-30">
              <div className="h-3 bg-gray-300 rounded w-3/4"></div>
              <div className="h-3 bg-gray-300 rounded w-1/2"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Info Text */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-3">
        <p className="text-xs text-blue-800">
          This is a preview of how your notification will appear on user
          devices.
        </p>
      </div>
    </div>
  );
}
