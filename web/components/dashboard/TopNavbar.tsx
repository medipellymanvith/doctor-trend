"use client";

import React, { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import {
  Bell,
  Search,
  Calendar,
  Sparkles,
  ChevronDown,
  User,
  CheckCircle2,
  AlertTriangle,
  Stethoscope,
  Shield,
  Clock
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export function TopNavbar() {
  const { user, logout } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const notifications = [
    {
      id: 1,
      title: "Monsoon Dengue Spike Alert",
      desc: "August case rates exceeded 14,000 threshold in Hyderabad cluster.",
      time: "10m ago",
      type: "alert",
    },
    {
      id: 2,
      title: "Epidemiological Sync Complete",
      desc: "State surveillance registry updated with 1,240 new records.",
      time: "1h ago",
      type: "success",
    },
    {
      id: 3,
      title: "Malaria Cluster Detected",
      desc: "Increased incidence in Warangal rural district wards.",
      time: "3h ago",
      type: "warning",
    },
  ];

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-20 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between shadow-xs">
      {/* Left: Quick Search / Context Title */}
      <div className="flex items-center gap-4 flex-1 max-w-lg">
        <div className="relative w-full max-w-md hidden sm:block">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search diseases, clusters, ICD codes, locations..."
            className="w-full bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-slate-800 text-xs sm:text-sm pl-9 pr-4 py-2 rounded-xl border border-slate-200/80 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all outline-none"
          />
        </div>
        <div className="sm:hidden flex items-center gap-2">
          <span className="font-bold text-slate-800 text-sm">DiseaseTrack</span>
        </div>
      </div>

      {/* Right: Actions, Live Indicator, Notification Bell & Doctor Profile */}
      <div className="flex items-center gap-3 sm:gap-4">


        {/* Notifications Bell */}
        <div className="relative">
          <button
            onClick={() => {
              setShowNotifications(!showNotifications);
              setShowProfileMenu(false);
            }}
            aria-label="Notifications"
            className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 hover:text-slate-900 border border-slate-200/80 transition-colors relative cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <h4 className="font-semibold text-slate-800 text-sm">Surveillance Alerts</h4>
                  <Badge variant="danger" size="sm">3 New</Badge>
                </div>
                <button
                  onClick={() => setShowNotifications(false)}
                  className="text-xs text-blue-600 hover:underline cursor-pointer"
                >
                  Mark read
                </button>
              </div>

              <div className="divide-y divide-slate-100 mt-2 max-h-72 overflow-y-auto">
                {notifications.map((n) => (
                  <div key={n.id} className="py-3 hover:bg-slate-50/80 rounded-lg px-2 -mx-2 transition-colors">
                    <div className="flex items-start gap-2.5">
                      {n.type === "alert" && (
                        <div className="w-6 h-6 rounded-md bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 mt-0.5">
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </div>
                      )}
                      {n.type === "warning" && (
                        <div className="w-6 h-6 rounded-md bg-amber-100 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                          <AlertTriangle className="w-3.5 h-3.5" />
                        </div>
                      )}
                      {n.type === "success" && (
                        <div className="w-6 h-6 rounded-md bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0 mt-0.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        </div>
                      )}
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-slate-800">{n.title}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">{n.desc}</p>
                        <span className="text-[10px] text-slate-400 mt-1 block">{n.time}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Doctor Profile Section */}
        <div className="relative">
          <button
            onClick={() => {
              setShowProfileMenu(!showProfileMenu);
              setShowNotifications(false);
            }}
            className="flex items-center gap-3 p-1.5 sm:px-3 sm:py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 transition-colors cursor-pointer"
          >
            <div className="relative">
              <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-blue-700 via-blue-600 to-cyan-500 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-blue-500/20">
                {user?.username ? user.username.slice(0, 2).toUpperCase() : "DR"}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </div>
            <div className="hidden sm:flex flex-col text-left leading-tight">
              <span className="text-xs font-bold text-slate-800 flex items-center gap-1">
                {user?.username ? user.username : "Dr. Practitioner"}
                <span className="text-[10px] text-blue-600 font-semibold px-1 rounded bg-blue-50 border border-blue-200">
                  MD
                </span>
              </span>
              <span className="text-[11px] text-slate-500 font-medium truncate max-w-[120px]">
                {user?.phoneNumber || "Surveillance Lead"}
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {/* Profile Menu Dropdown */}
          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
              <div className="p-2 border-b border-slate-100 mb-2">
                <p className="text-xs font-bold text-slate-800">
                  {user?.username ? user.username : "Dr. Practitioner"}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {user?.email || "doctor@diseasetrack.org"}
                </p>
                {user?.phoneNumber && (
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    Tel: {user.phoneNumber}
                  </p>
                )}
                <div className="mt-2 flex items-center gap-1.5 text-[11px] text-blue-600 font-medium bg-blue-50/80 px-2 py-1 rounded-lg">
                  <Stethoscope className="w-3.5 h-3.5" />
                  <span>Verified Clinical Node</span>
                </div>
              </div>
              <div className="space-y-1">
                <button
                  onClick={() => setShowProfileMenu(false)}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  <span>Physician Credentials</span>
                </button>
                <button
                  onClick={() => setShowProfileMenu(false)}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 flex items-center gap-2 cursor-pointer"
                >
                  <Shield className="w-3.5 h-3.5 text-slate-400" />
                  <span>Surveillance Permissions</span>
                </button>
                <div className="pt-1.5 border-t border-slate-100 mt-1">
                  <button
                    onClick={() => {
                      setShowProfileMenu(false);
                      logout();
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
