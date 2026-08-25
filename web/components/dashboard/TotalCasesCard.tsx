"use client";

import React from "react";
import { Users, TrendingUp } from "lucide-react";
import { STAT_METRICS } from "@/data/mockData";
import { useDashboardData } from "@/context/dashboardContext";

export function TotalCasesCard() {
  const { data, loading } = useDashboardData();
  const fallback = STAT_METRICS.totalCases;

  let totalCases: number | null = null;
  if (data?.casesByDisease && Object.keys(data.casesByDisease).length > 0) {
    const sum = Object.values(data.casesByDisease).reduce(
      (acc, curr) => acc + (typeof curr === "number" ? curr : 0),
      0,
    );
    if (sum > 0) totalCases = sum;
  } else if (data?.casesByGender) {
    const sum =
      (data.casesByGender.Male || 0) + (data.casesByGender.Female || 0);
    if (sum > 0) totalCases = sum;
  }

  const displayValue =
    totalCases !== null ? totalCases.toLocaleString() : fallback.value;

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-soft hover:shadow-card-hover transition-all duration-300 relative overflow-hidden group">
      {/* 3D background accent glow */}
      <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-blue-500/10 rounded-full blur-xl group-hover:scale-125 transition-transform duration-500 pointer-events-none" />

      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
          {fallback.label}
        </span>
        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-sm group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
          <Users className="w-5 h-5" />
        </div>
      </div>

      <div className="space-y-1">
        <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          {loading && !data ? (
            <span className="inline-block w-24 h-8 bg-slate-200 animate-pulse rounded-lg" />
          ) : (
            displayValue
          )}
        </h3>

        <div className="flex items-center gap-1.5 pt-1">
          <span className="inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-md bg-rose-50 text-rose-600 border border-rose-100">
            <TrendingUp className="w-3.5 h-3.5" />
            {fallback.change}
          </span>
          <span className="text-xs text-slate-600 font-medium">
            {fallback.subtext}
          </span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100/80 flex items-center justify-between text-[11px] text-slate-600">
        <span>Logged Registry</span>
        <span className="font-semibold text-blue-600">Cumulative Count</span>
      </div>
    </div>
  );
}

