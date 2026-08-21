"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { TopNavbar } from "@/components/dashboard/TopNavbar";
import { AiChatWidget } from "@/components/chat/AiChatWidget";
import { AuthProvider } from "@/lib/AuthContext";

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login" || pathname === "/signup";

  if (isAuthPage) {
    return (
      <AuthProvider>
        <main className="min-h-screen w-full flex items-center justify-center bg-slate-950">
          {children}
        </main>
      </AuthProvider>
    );
  }

  return (
    <AuthProvider>
      <div className="min-h-full flex bg-[#F8FAFC] text-slate-900 selection:bg-blue-600 selection:text-white w-full">
        {/* Dark Navy Sticky Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 min-h-screen">
          {/* Top Navbar with Doctor Profile */}
          <TopNavbar />

          {/* Page Body */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
            {children}
          </main>
        </div>

        {/* Global Floating AI Copilot Widget */}
        <AiChatWidget />
      </div>
    </AuthProvider>
  );
}
