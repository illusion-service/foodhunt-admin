"use client";

import React, { useState } from "react";
import { Header, Sidebar } from "./_components";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen bg-accent-light">
      <div
        className={`fixed inset-y-0 left-0 z-30 w-64 bg-white shadow-lg border-r border-gray-border transform transition-transform duration-300 ease-in-out ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0 lg:static`}>
        <Sidebar />
      </div>

      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}></div>
      )}

      <main className="flex-1 overflow-y-auto">
        <Header onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)} />
        <div className="p-6 space-y-6">{children}</div>
      </main>
    </div>
  );
}
