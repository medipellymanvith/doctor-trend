"use client";

import React from "react";
import { MapPin, AlertCircle } from "lucide-react";
import { STAT_METRICS } from "@/data/mockData";
import { useDashboardData } from "@/context/dashboardContext";
import { useValues } from "@/context/values";

export function TotalLocationsCard() {
  const { data, loading: dashLoading } = useDashboardData();
  const { locations, totalLocations: valuesTotal, loading: valuesLoading } = useValues();
  const fallback = STAT_METRICS.totalLocations;

  let count: number = 0;
  if (data?.casesByLocation && Object.keys(data.casesByLocation).length > 0) {
    count = Object.keys(data.casesByLocation).length;
  } else if (locations && locations.length > 0) {
    count = locations.length;
  } else if (valuesTotal > 0) {
    count = valuesTotal;
  }

  let epicenter = fallback.highlight;
  if (data?.casesByLocation && Object.keys(data.casesByLocation).length > 0) {
    const entries = Object.entries(data.casesByLocation);
    entries.sort((a, b) => b[1] - a[1]);
    if (entries.length > 0) {
      epicenter = entries[0][0];
    }
  } else if (locations.length > 0) {
    epicenter = locations[0];
  }

  const isLoading = dashLoading && valuesLoading && count === 0;

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-soft hover:shadow-card-hover transition-all duration-300 relative overflow-hidden group">
      {/* 3D background accent glow */}
      <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-teal-500/10 rounded-full blur-xl group-hover:scale-125 transition-transform duration-500 pointer-events-none" />

      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
          {fallback.label}
        </span>
        <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center shadow-sm group-hover:scale-110 group-hover:bg-teal-600 group-hover:text-white transition-all duration-300">
          <MapPin className="w-5 h-5" />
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
          <span className="text-xs text-slate-500 font-medium">Districts</span>
        </div>

        <div className="flex items-center gap-1.5 pt-1">
          <span className="inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-100">
            <AlertCircle className="w-3 h-3" />
            {fallback.change}
          </span>
          <span className="text-xs text-slate-600 font-medium">
            {fallback.subtext}
          </span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100/80 flex items-center justify-between text-[11px] text-slate-600">
        <span>Epicenter</span>
        <span className="font-semibold text-teal-700">{epicenter}</span>
      </div>
    </div>
  );
}

