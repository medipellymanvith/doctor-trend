"use client";

import { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { TrendingUp, Activity, AlertCircle, TrendingDown } from "lucide-react";
import { useDashboardData } from "@/context/dashboardContext";
import { getSeverity, monthsMap } from "@/utils/monthsMap";
import { trendAnalysis } from "@/utils/trendAnalysis";
import { renderThreeState } from "./commonTypes/threeStates";
import { formatCount } from "@/utils/formatCount";
import { useValues } from "@/context/values";

const CustomTrendTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const prevCases = data.previousYearCases;
    const diff = data.cases - prevCases;
    const value = data.value;
    const severity = getSeverity(data.percentage);
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-4 rounded-2xl shadow-2xl border border-slate-700/80 min-w-60 animate-in fade-in zoom-in-95 duration-150 z-50">
        <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse" />
            <span className="font-bold text-sm tracking-wide">
              {data.month}
            </span>
          </div>
          <span className="text-md font-semibold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
            {formatCount(data.cases)} cases
          </span>
        </div>
        <span className="flex items-center gap-2">
          <span className={`font-bold text-sm tracking-wide }`}>
            Condition :{" "}
            <span className={`${severity.color}`}>{severity.label}</span>
          </span>
        </span>
      </div>
    );
  }
  return null;
};

export function DiseaseCaseTrendChart() {
  const [mounted, setMounted] = useState(false);
  const diseases = useValues().diseases ?? [];

  const [timeRange, setTimeRange] = useState<"Month" | "Year">("Month");

  const [disease, setDisease] = useState("");

  const { data, loading, error, fetchBox } = useDashboardData();

  const refined_data = monthsMap(
    data?.trendOverTime,
    timeRange === "Month",
    true,
  );

  const trendAnalysisData = trendAnalysis(refined_data);

  const isNull = refined_data.length === 0;

  useEffect(() => {
    setMounted(true);
  }, []);

  const stateUI = renderThreeState(mounted, loading, error, isNull);
  if (stateUI) {
    return stateUI;
  }
  return (
    <div className="bg-white h-full rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-soft hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between">
      <div>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold shadow-sm">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-base sm:text-lg tracking-tight">
                Disease Case Trend Over Time
              </h3>
              <p className="text-xs text-slate-500">
                Monthly incidence curve across all tracked diseases (Jan – Dec
                2025)
              </p>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <div className="flex items-center gap-2">
            <label
              htmlFor="time-range"
              className="text-sm font-medium text-gray-600"
            >
              Range:
            </label>

            <select
              id="time-range"
              value={timeRange}
              onChange={(e) => {
                const value = e.target.value as "Month" | "Year";
                setTimeRange(value);

                fetchBox("1", {
                  box1_time_range: value,
                  box1_disease: disease !== "All" ? disease : "",
                });
              }}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-blue-500"
            >
              <option value="Month">Month</option>
              <option value="Year">Year</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label
              htmlFor="time-range"
              className="text-sm font-medium text-gray-600"
            >
              Disease:
            </label>

            <select
              id="disease"
              value={disease}
              onChange={(e) => {
                const value = e.target.value;
                setDisease(value);
                fetchBox("1", {
                  box1_disease: value !== "All" ? value : "",
                  box1_time_range: timeRange,
                });
              }}
              className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-blue-500"
            >
              <option value="All">All</option>
              {diseases.map((i, idx) => (
                <option value={i} key={idx}>
                  {i}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Chart Canvas with SVG 3D Gradients */}
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={refined_data}
            margin={{ top: 15, right: 15, left: -10, bottom: 5 }}
          >
            <defs>
              {/* 3D Depth Gradient for Primary Area */}
              <linearGradient
                id="caseTrendGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#2563EB" stopOpacity={0.45} />
                <stop offset="50%" stopColor="#3B82F6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#60A5FA" stopOpacity={0.0} />
              </linearGradient>

              {/* Glowing Line Stroke Gradient */}
              <linearGradient id="strokeGradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3B82F6" />
                <stop offset="60%" stopColor="#2563EB" />
                <stop offset="85%" stopColor="#DC2626" />
                <stop offset="100%" stopColor="#2563EB" />
              </linearGradient>

              <filter id="shadowGlow" height="150%">
                <feDropShadow
                  dx="0"
                  dy="4"
                  stdDeviation="4"
                  floodColor="#2563EB"
                  floodOpacity="0.28"
                />
              </filter>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#F1F5F9"
            />

            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={{ stroke: "#E2E8F0" }}
              tick={{ fill: "#64748B", fontSize: 12, fontWeight: 500 }}
              dy={8}
            />
            <YAxis
              tickLine={false}
              axisLine={{ stroke: "#E2E8F0" }}
              tick={{ fill: "#64748B", fontSize: 11 }}
              tickFormatter={(v) =>
                `${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`
              }
              dx={-5}
            />

            <Tooltip
              content={<CustomTrendTooltip />}
              cursor={{
                stroke: "#94A3B8",
                strokeWidth: 1.5,
                strokeDasharray: "4 4",
              }}
            />

            <Area
              type="monotone"
              dataKey="cases"
              stroke="url(#strokeGradient)"
              strokeWidth={3.5}
              fill="url(#caseTrendGradient)"
              dot={{ r: 4, fill: "#2563EB", stroke: "#FFFFFF", strokeWidth: 2 }}
              activeDot={{
                r: 7,
                fill: "#1D4ED8",
                stroke: "#FFFFFF",
                strokeWidth: 3,
                className: "filter drop-shadow-md animate-pulse",
              }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Info */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-700 gap-2">
        <span className="flex font-semibold items-center gap-1.5">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              trendAnalysisData.direction === "growing"
                ? "bg-red-500"
                : trendAnalysisData.direction === "decreasing"
                  ? "bg-green-500"
                  : "bg-gray-400"
            }`}
          />
          Cases are{" "}
          {trendAnalysisData.direction === "growing"
            ? "growing"
            : trendAnalysisData.direction === "decreasing"
              ? "decreasing"
              : "stable"}{" "}
          by {trendAnalysisData.percentage}% from {trendAnalysisData.firstYear}{" "}
          to {trendAnalysisData.lastYear}
          {trendAnalysisData.direction === "growing" ? (
            <TrendingUp className="w-5 h-5 text-red-500 ml-2" />
          ) : (
            <TrendingDown className="w-5 text-green-500 h-5 ml-2" />
          )}
        </span>
      </div>
    </div>
  );
}
