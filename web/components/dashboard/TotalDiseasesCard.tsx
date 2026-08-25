"use client";

import React from "react";
import { Bug, Sparkles } from "lucide-react";
import { STAT_METRICS } from "@/data/mockData";
import { useDashboardData } from "@/context/dashboardContext";
import { useValues } from "@/context/values";

export function TotalDiseasesCard() {
  const { data, loading: dashLoading } = useDashboardData();
  const { diseases, totalDiseases: valuesTotal, loading: valuesLoading } = useValues();
  const fallback = STAT_METRICS.totalDiseases;

  let count: number = 0;
  if (data?.casesByDisease && Object.keys(data.casesByDisease).length > 0) {
    count = Object.keys(data.casesByDisease).length;
  } else if (diseases && diseases.length > 0) {
    count = diseases.length;
  } else if (valuesTotal > 0) {
    count = valuesTotal;
  }

  let topDisease = fallback.highlight;
  if (data?.casesByDisease && Object.keys(data.casesByDisease).length > 0) {
    const entries = Object.entries(data.casesByDisease);
    entries.sort((a, b) => b[1] - a[1]);
    if (entries.length > 0) {
      topDisease = entries[0][0];
    }
  } else if (diseases.length > 0) {
    topDisease = diseases[0];
  }

  const isLoading = dashLoading && valuesLoading && count === 0;

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-soft hover:shadow-card-hover transition-all duration-300 relative overflow-hidden group">
      {/* 3D background accent glow */}
      <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-purple-500/10 rounded-full blur-xl group-hover:scale-125 transition-transform duration-500 pointer-events-none" />

      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
          {fallback.label}
        </span>
        <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shadow-sm group-hover:scale-110 group-hover:bg-purple-600 group-hover:text-white transition-all duration-300">
          <Bug className="w-5 h-5" />
        </div>
      </div>

      <div className="space-y-1">
        <div className="flex items-baseline gap-2">
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {isLoading ? (
              <span className="inline-block w-16 h-8 bg-slate-200 animate-pulse rounded-lg" />
            ) : (
              count || fallback.value
            )}
          </h3>
          <span className="text-xs text-slate-500 font-medium">Pathogens</span>
        </div>

        <div className="flex items-center gap-1.5 pt-1">
          <span className="inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-100">
            <Sparkles className="w-3 h-3" />
            {fallback.change}
          </span>
          <span className="text-xs text-slate-600 font-medium">
            {fallback.subtext}
          </span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100/80 flex items-center justify-between text-[11px] text-slate-600">
        <span>High Priority</span>
        <span className="font-semibold text-rose-600 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
          {topDisease}
        </span>
      </div>
    </div>
  );
}

