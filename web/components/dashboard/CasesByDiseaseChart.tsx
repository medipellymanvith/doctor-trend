"use client";

import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { Bug } from "lucide-react";
import { useDashboardData } from "@/context/dashboardContext";
import { renderThreeState } from "./commonTypes/threeStates";
import { Disease_case_map } from "@/utils/Disease_cases";
import { monthsToNum } from "@/utils/monthsMap";
import { formatCount } from "@/utils/formatCount";
import { useValues } from "@/context/values";
const gradients = [
  ["#2563EB", "#60A5FA"],
  ["#7C3AED", "#A78BFA"],
  ["#059669", "#34D399"],
  ["#EA580C", "#FB923C"],
];

const CustomDiseaseTooltip = ({ active, payload, month, timerange }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-2xl border border-slate-700/80 min-w-52.5 animate-in fade-in zoom-in-95 duration-150 z-50">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
          <span className="font-bold text-sm text-white">{data.name}</span>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
              data.severity === "Critical"
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                : data.severity === "High"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
            }`}
          >
            {data.Disease}
          </span>
        </div>

        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Total Cases:</span>
            <span className="font-bold text-white text-sm">
              {formatCount(data.cases)}
            </span>
            In
            {timerange === "Month" && (
              <span className="text-slate-400">
                {monthsToNum[month as keyof typeof monthsToNum]}
              </span>
            )}
            {timerange === "Year" && (
              <span className="text-slate-400">{data.month}</span>
            )}
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export function CasesByDiseaseChart() {
  const [mounted, setMounted] = useState(false);
  const { data, loading, error, fetchBox } = useDashboardData();
  const [timerange, setTimeRange] = useState("Month");
  const [specificrange, setSpecificRange] = useState("");
  const isNull = data?.casesByDisease?.length === 0;
  const YearTimeline = useValues().years ?? [];
  const MonthTimeline = useValues().months ?? [];
  useEffect(() => {
    setMounted(true);
  }, []);
  const Isdisbaled = !specificrange;
  const refined_data = Disease_case_map(data?.casesByDisease || {});
  const stateUI = renderThreeState(mounted, loading, error, isNull);
  if (stateUI) {
    return stateUI;
  }

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-soft hover:shadow-card-hover transition-all duration-300 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold shadow-sm">
            <Bug className="w-5 h-5" />
          </div>

          <div>
            <h3 className="font-bold text-slate-800 text-base sm:text-lg tracking-tight">
              Cases by Disease
            </h3>

            <p className="text-xs text-slate-500">
              Pathogen breakdown & total case volume
            </p>
          </div>
        </div>
        {/* Highest Disease */}
        {refined_data.highestDisease?.length > 0 && (
          <span className="text-xs sm:text-sm font-bold text-rose-600 bg-rose-50 px-3 py-1.5 rounded-full border border-rose-100 whitespace-nowrap">
            {refined_data.highestDisease.map((item) => item.Disease).join(", ")}
            {" #1 "}({refined_data.highestCases.toLocaleString()})
          </span>
        )}
      </div>
      <div className="flex gap-2 mt-1 mb-2">
        <div className="flex items-center gap-2">
          <label
            htmlFor="time-range"
            className="text-sm font-medium text-gray-600"
          >
            Range:
          </label>

          <select
            id="time-range"
            value={timerange}
            onChange={(e) => {
              const value = e.target.value as "Month" | "Year";
              setTimeRange(value);
            }}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-blue-500"
          >
            <option value="Month">Month</option>
            <option value="Year">Year</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label
            htmlFor="specificrange"
            className="text-sm font-medium text-gray-600"
          >
            Specific:
          </label>

          <select
            id="specificrange"
            value={specificrange}
            onChange={(e) => {
              const value = e.target.value;
              setSpecificRange(value);
            }}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-blue-500"
          >
            <option value={""}>All</option>
            {timerange === "Month"
              ? MonthTimeline.map((i, idx) => (
                  <option value={i} key={idx}>
                    {i}
                  </option>
                ))
              : YearTimeline.map((i, idx) => (
                  <option value={i} key={idx}>
                    {i}
                  </option>
                ))}
          </select>
        </div>
        <button
          className="ml-auto bg-green-800 text-sm font-semibold shadow-lg px-2 rounded-md text-white cursor-pointer active:shadow disabled:opacity-50"
          onClick={() =>
            fetchBox("2", {
              box2_time_range: timerange,
              box2_specific_range: specificrange,
            })
          }
        >
          update
        </button>
      </div>

      {/* Horizontal Bar Chart */}
      <div className="h-100 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={refined_data.refined_data}
            margin={{
              top: 10,
              right: 35,
              left: 15,
              bottom: 10,
            }}
            barCategoryGap={10}
          >
            <defs>
              {refined_data.refined_data.map((item, idx) => {
                const [gradientStart, gradientEnd] =
                  gradients[idx % gradients.length];

                return (
                  <linearGradient
                    key={`diseaseGrad-${idx}`}
                    id={`diseaseGrad-${idx}`}
                    x1="0"
                    y1="0"
                    x2="1"
                    y2="0"
                  >
                    <stop offset="0%" stopColor={gradientStart} />

                    <stop offset="100%" stopColor={gradientEnd} />
                  </linearGradient>
                );
              })}
            </defs>

            {/* Grid */}
            <CartesianGrid
              strokeDasharray="3 3"
              horizontal={false}
              stroke="#F1F5F9"
            />

            {/* X Axis */}
            <XAxis
              type="number"
              tickLine={false}
              axisLine={{
                stroke: "#E2E8F0",
              }}
              tick={{
                fill: "#64748B",
                fontSize: 11,
              }}
              tickFormatter={(v) => formatCount(v)}
            />

            {/* Y Axis */}
            <YAxis
              type="category"
              dataKey="Disease"
              tickLine={false}
              axisLine={{
                stroke: "#E2E8F0",
              }}
              tick={{
                fill: "#334155",
                fontSize: 12,
                fontWeight: 600,
              }}
              width={90}
            />

            {/* Tooltip */}
            <Tooltip
              content={
                <CustomDiseaseTooltip
                  month={specificrange}
                  timerange={timerange}
                />
              }
              cursor={{
                fill: "rgba(241, 245, 249, 0.6)",
              }}
            />

            {/* Bars */}
            <Bar
              dataKey="cases"
              radius={[0, 10, 10, 0]}
              barSize={32}
              className="transition-all duration-300 hover:opacity-90"
            >
              {refined_data.refined_data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={`url(#diseaseGrad-${index})`}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-slate-500">
          <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />

          <span>Highest Case Volume</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-700">
            {refined_data.highestDisease
              ?.map((item) => item.Disease)
              .join(", ")}
          </span>

          <span className="text-xs font-bold text-rose-600">
            {formatCount(refined_data.highestCases)} cases
          </span>
        </div>
      </div>
    </div>
  );
}
