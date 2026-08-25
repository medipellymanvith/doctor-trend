"use client";

import React, { useState, useEffect } from "react";
import { CalendarDays, Info } from "lucide-react";
import { MONTH_NAMES, getHeatmapColor } from "@/data/mockData";
import { useDashboardData } from "@/context/dashboardContext";
import { renderThreeState } from "./commonTypes/threeStates";

export function MonthlyHeatmap() {
  const [mounted, setMounted] = useState(false);
  const [hoveredCell, setHoveredCell] = useState<{
    year: number;
    month: string;
    cases: number;
    intensityLabel: string;
  } | null>(null);
  const { data, loading, error } = useDashboardData();

  useEffect(() => {
    setMounted(true);
  }, []);

  const heatmapData = data?.heatmapData ?? {};
  const years = Object.keys(heatmapData)
    .map(Number)
    .sort((a, b) => a - b);

  const isNull = years.length === 0;

  const stateUI = renderThreeState(mounted, loading, error, isNull);
  if (stateUI) return stateUI;

  const legendLevels = [
    { label: "< 4.5k (Low)", colorClass: "bg-blue-50 border-blue-200" },
    {
      label: "4.5k - 7k (Moderate)",
      colorClass: "bg-blue-200 border-blue-300",
    },
    { label: "7k - 10k (Elevated)", colorClass: "bg-blue-400 border-blue-400" },
    {
      label: "10k - 13k (High Surge)",
      colorClass: "bg-indigo-600 border-indigo-600",
    },
    {
      label: "> 13k (Critical Peak)",
      colorClass: "bg-rose-600 border-rose-600",
    },
  ];

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-soft hover:shadow-card-hover transition-all duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold shadow-sm">
            <CalendarDays className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base sm:text-lg tracking-tight">
              Monthly Heatmap (All Diseases)
            </h3>
            <p className="text-xs text-slate-500">
              Cross-annual transmission density matrix
            </p>
          </div>
        </div>

        {/* Hovered cell live preview badge */}
        {hoveredCell ? (
          <div className="flex items-center gap-2 bg-slate-900 text-white px-3 py-1.5 rounded-xl text-xs animate-in fade-in duration-150">
            <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping" />
            <span>
              <strong>
                {hoveredCell.month} {hoveredCell.year}:
              </strong>{" "}
              {hoveredCell.cases.toLocaleString()} cases (
              {hoveredCell.intensityLabel})
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
            <Info className="w-3.5 h-3.5" />
            <span>Hover on cells for exact values</span>
          </div>
        )}
      </div>

      {/* Heatmap Table Matrix */}
      <div className="overflow-x-auto pb-2">
        <div className="min-w-155">
          {/* Column Month Headers */}
          <div className="grid grid-cols-13 gap-1.5 mb-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider py-1 px-2 text-right">
              Year
            </div>
            {MONTH_NAMES.map((month) => (
              <div
                key={month}
                className="text-[11px] font-bold text-slate-600 uppercase tracking-wider text-center py-1 bg-slate-50 rounded-lg border border-slate-100"
              >
                {month}
              </div>
            ))}
          </div>

          {/* Year Rows */}
          <div className="space-y-1.5">
            {years.map((year) => {
              const rowData = heatmapData[String(year)] ?? {};
              return (
                <div
                  key={year}
                  className="grid grid-cols-13 gap-1.5 items-center"
                >
                  {/* Year Label */}
                  <div className="text-xs font-extrabold text-slate-800 py-2 px-2 text-right tracking-tight bg-slate-100/70 rounded-lg">
                    {year}
                  </div>

                  {/* 12 Month Cells */}
                  {MONTH_NAMES.map((month) => {
                    const cases = rowData[month] ?? 0;
                    const colorStyle = getHeatmapColor(cases);

                    return (
                      <div
                        key={`${year}-${month}`}
                        onMouseEnter={() =>
                          setHoveredCell({
                            year,
                            month,
                            cases,
                            intensityLabel: colorStyle.label,
                          })
                        }
                        onMouseLeave={() => setHoveredCell(null)}
                        className={`h-11 rounded-lg border flex flex-col items-center justify-center cursor-pointer transition-all duration-200 hover:scale-110 hover:z-20 hover:shadow-lg ${colorStyle.bg}`}
                      >
                        <span
                          className={`text-xs font-bold leading-tight ${colorStyle.text}`}
                        >
                          {cases >= 1000
                            ? `${(cases / 1000).toFixed(1)}k`
                            : cases > 0
                              ? cases
                              : "–"}
                        </span>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Caption and Legend Footer */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <p className="text-xs text-slate-500 italic">
          * Darker color represents higher number of cases.
        </p>

        {/* Color scale legend */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-slate-400">
            Scale:
          </span>
          {legendLevels.map((lvl) => (
            <div
              key={lvl.label}
              className="flex items-center gap-1 text-[11px] text-slate-600"
            >
              <span
                className={`w-3.5 h-3.5 rounded border ${lvl.colorClass}`}
              />
              <span className="text-[10px]">{lvl.label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
