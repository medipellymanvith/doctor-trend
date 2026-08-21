"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  LayoutDashboard,
  UserPlus,
  UploadCloud,
  FileSpreadsheet,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Stethoscope,
  HeartPulse,
  Info,
} from "lucide-react";
import { clsx } from "clsx";

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(true);

  const navItems = [
    {
      name: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      badge: "Live",
      badgeColor: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
    },
    {
      name: "Register Patient",
      href: "/register-patient",
      icon: UserPlus,
      badge: "Form",
      badgeColor: "bg-blue-500/20 text-blue-300 border-blue-500/30",
    },
    {
      name: "Upload Dataset",
      href: "/upload-dataset",
      icon: UploadCloud,
      badge: "CSV",
      badgeColor: "bg-teal-500/20 text-teal-300 border-teal-500/30",
    },
    {
      name: "Data Information",
      href: "/data-information",
      icon: FileSpreadsheet,
      badge: "Table",
      badgeColor: "bg-purple-500/20 text-purple-300 border-purple-500/30",
    },
  ];

  return (
    <aside
      className={clsx(
        "bg-slate-800 text-slate-300 flex flex-col justify-between transition-all duration-300 border-r border-slate-800/80 shrink-0 select-none z-30 h-screen sticky top-0 shadow-2xl overflow-y-auto",
        collapsed ? "w-20" : "w-64 md:w-72",
      )}
    >
      {/* Top Header / Brand */}
      <div>
        <div className="p-4 md:p-5 border-b border-slate-800/70 flex items-center justify-between">
          <Link
            href="/dashboard"
            className="flex items-center gap-3 group focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center text-white shadow-lg shadow-blue-500/25 shrink-0 group-hover:scale-105 transition-transform">
              <HeartPulse className="w-5 h-5 animate-pulse" />
            </div>
            {!collapsed && (
              <div className="flex flex-col leading-tight overflow-hidden">
                <span className="font-bold text-base tracking-tight text-white flex items-center gap-1.5">
                  DiseaseTrack
                  <span className="text-[10px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">
                    Pro
                  </span>
                </span>
                <span className="text-[11px] text-slate-400 font-medium truncate">
                  Disease Trend Analytics
                </span>
              </div>
            )}
          </Link>
        </div>

        {/* Navigation Section */}
        <div className="p-3">
          {!collapsed && (
            <p className="px-3 text-[11px] font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Surveillance Analytics
            </p>
          )}

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.href ||
                (item.href === "/dashboard" && pathname === "/");

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={clsx(
                    "flex items-center gap-3 px-3 py-3 rounded-xl font-medium text-sm transition-all duration-200 group relative",
                    isActive
                      ? "bg-slate-400  w-12 from-blue-600 to-blue-700 text-white shadow-lg shadow-blue-600/30 font-semibold"
                      : "text-slate-400 hover:text-white hover:bg-slate-800/60",
                  )}
                  title={collapsed ? item.name : undefined}
                >
                  <Icon
                    className={clsx(
                      "w-5 h-5 ml-1 shrink-0 transition-transform group-hover:scale-110",
                      isActive
                        ? "text-white"
                        : "text-slate-400 group-hover:text-blue-400",
                    )}
                  />

                  {!collapsed && (
                    <div className="flex items-center justify-between flex-1 overflow-hidden">
                      <span className="truncate">{item.name}</span>
                      {item.badge && (
                        <span
                          className={clsx(
                            "text-[10px] font-medium px-2 py-0.5 rounded-md border",
                            isActive
                              ? "bg-white/20 text-white border-white/30"
                              : item.badgeColor,
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </div>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Bottom Medical Status Box */}
      <div className="p-3 border-t border-slate-800/80">
        {!collapsed ? (
          <div className="bg-slate-800/50 rounded-xl p-3.5 border border-slate-700/60">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-7 h-7 rounded-lg bg-teal-500/20 text-teal-400 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">
                  System Active
                </p>
                <p className="text-[11px] text-slate-400">
                  Surveillance Mode v2.4
                </p>
              </div>
            </div>
            <div className="w-full bg-slate-700/60 h-1.5 rounded-full overflow-hidden mb-1.5">
              <div className="bg-linear-to-r from-teal-400 to-blue-500 h-full w-[88%] rounded-full" />
            </div>
            <div className="flex items-center justify-between text-[10px] text-slate-400">
              <span>Epidemiology Grid</span>
              <span className="text-teal-400 font-medium">99.8% Sync</span>
            </div>
          </div>
        ) : (
          <div
            className="flex justify-center p-2 rounded-xl bg-slate-800/50 text-teal-400 cursor-pointer"
            title="System Active: 99.8% Sync"
          >
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
        )}
      </div>
    </aside>
  );
}
