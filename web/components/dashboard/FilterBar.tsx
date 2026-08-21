"use client";

import React, { useState } from "react";
import { Filter, Calendar, MapPin, Activity, Check, RefreshCw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DISEASES_LIST, LOCATIONS_LIST } from "@/data/mockData";

export interface FilterState {
  disease: string;
  location: string;
  dateRange: string;
}

export interface FilterBarProps {
  onApplyFilters?: (filters: FilterState) => void;
}

export function FilterBar({ onApplyFilters }: FilterBarProps) {
  const [selectedDisease, setSelectedDisease] = useState("All");
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [selectedDateRange, setSelectedDateRange] = useState("Jan 2025 – Dec 2025");
  const [isApplying, setIsApplying] = useState(false);
  const [showAppliedToast, setShowAppliedToast] = useState(false);

  const handleApply = () => {
    setIsApplying(true);
    setTimeout(() => {
      setIsApplying(false);
      setShowAppliedToast(true);
      if (onApplyFilters) {
        onApplyFilters({
          disease: selectedDisease,
          location: selectedLocation,
          dateRange: selectedDateRange,
        });
      }
      setTimeout(() => setShowAppliedToast(false), 2500);
    }, 450);
  };

  const handleReset = () => {
    setSelectedDisease("All");
    setSelectedLocation("All");
    setSelectedDateRange("Jan 2025 – Dec 2025");
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-soft mb-6 relative">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        {/* Title & Filter badge */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-bold text-slate-800 tracking-tight">
              Surveillance Filters
            </h2>
            <p className="text-xs text-slate-500">
              Filter epidemiological indicators in real-time
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex items-center gap-3 flex-1 lg:max-w-3xl lg:justify-end">
          {/* Disease Select */}
          <div className="relative flex-1 min-w-[170px]">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">
              Disease
            </label>
            <div className="relative">
              <Activity className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedDisease}
                onChange={(e) => setSelectedDisease(e.target.value)}
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm font-medium bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-slate-800 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all cursor-pointer"
              >
                <option value="All">All Diseases (6 Tracked)</option>
                {DISEASES_LIST.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Location Select */}
          <div className="relative flex-1 min-w-[170px]">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">
              Location / Cluster
            </label>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedLocation}
                onChange={(e) => setSelectedLocation(e.target.value)}
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm font-medium bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-slate-800 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all cursor-pointer"
              >
                <option value="All">All Locations (18 Zones)</option>
                {LOCATIONS_LIST.map((loc) => (
                  <option key={loc} value={loc}>
                    {loc}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date Range Picker / Select */}
          <div className="relative flex-1 min-w-[190px]">
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-600 mb-1">
              Surveillance Period
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedDateRange}
                onChange={(e) => setSelectedDateRange(e.target.value)}
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm font-medium bg-slate-50 hover:bg-slate-100/80 focus:bg-white text-slate-800 rounded-xl border border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 outline-none transition-all cursor-pointer"
              >
                <option value="Jan 2025 – Dec 2025">Jan 2025 – Dec 2025 (Annual)</option>
                <option value="Jan 2026 – Dec 2026">Jan 2026 – Dec 2026 (Forecast)</option>
                <option value="Jan 2024 – Dec 2024">Jan 2024 – Dec 2024 (Historical)</option>
                <option value="Q3 2025 (Monsoon)">Q3 Monsoon Peak (Jul - Sep 2025)</option>
                <option value="Last 6 Months">Last 6 Months (Rolling)</option>
              </select>
            </div>
          </div>

          {/* Apply & Reset Buttons */}
          <div className="flex items-end gap-2 pt-2 sm:pt-0 sm:self-end">
            <Button
              onClick={handleApply}
              loading={isApplying}
              variant="primary"
              size="md"
              className="px-5 shadow-md shadow-blue-500/20 w-full sm:w-auto"
              icon={<Filter className="w-3.5 h-3.5" />}
            >
              Apply
            </Button>
            <Button
              onClick={handleReset}
              variant="outline"
              size="md"
              className="p-2.5 hover:bg-slate-100 text-slate-500"
              title="Reset Filters"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Instant Feedback Toast Banner */}
      {showAppliedToast && (
        <div className="absolute top-2 right-4 bg-slate-900 text-white text-xs px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-1 z-10">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>Filters applied: <strong>{selectedDisease}</strong> in <strong>{selectedLocation}</strong> ({selectedDateRange})</span>
        </div>
      )}
    </div>
  );
}
