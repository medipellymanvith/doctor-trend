"use client";

import React, { useState, useEffect } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceDot,
} from "recharts";
import { TrendingUp, Activity, Sparkles, AlertCircle } from "lucide-react";
import { MONTHLY_TREND_DATA } from "@/data/mockData";

// Custom Rich Tooltip for Disease Trend
const CustomTrendTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    const prevCases = data.previousYearCases;
    const diff = data.cases - prevCases;
    const diffPercent = ((diff / prevCases) * 100).toFixed(1);
    const isIncrease = diff > 0;

    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-4 rounded-2xl shadow-2xl border border-slate-700/80 min-w-[240px] animate-in fade-in zoom-in-95 duration-150 z-50">
        <div className="flex items-center justify-between pb-2 mb-2.5 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-400 animate-pulse" />
            <span className="font-bold text-sm tracking-wide">
              {data.month} 2025
            </span>
          </div>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30">
            Epidemiology Log
          </span>
        </div>

        <div className="mb-3">
          <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">
            Total Logged Cases
          </div>
          <div className="text-2xl font-extrabold text-white flex items-baseline gap-2">
            {data.cases.toLocaleString()}
            <span
              className={`text-xs font-bold ${isIncrease ? "text-rose-400" : "text-emerald-400"}`}
            >
              {isIncrease ? "↗ +" : "↘ -"}
              {Math.abs(Number(diffPercent))}% vs LY
            </span>
          </div>
        </div>

        {/* Breakdown of major diseases for that month */}
        <div className="space-y-1.5 pt-2 border-t border-slate-800/80 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-slate-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> Dengue
            </span>
            <span className="font-semibold text-slate-200">
              {data.dengue.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-orange-500" /> Malaria
            </span>
            <span className="font-semibold text-slate-200">
              {data.malaria.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Typhoid
            </span>
            <span className="font-semibold text-slate-200">
              {data.typhoid.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-slate-300 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500" /> Influenza
            </span>
            <span className="font-semibold text-slate-200">
              {data.influenza.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export function DiseaseCaseTrendChart() {
  const [mounted, setMounted] = useState(false);
  const [activeRange, setActiveRange] = useState<"All" | "Q3" | "Q4">("All");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-80 w-full rounded-2xl bg-white p-6 border border-slate-200/80 shadow-soft animate-pulse flex items-center justify-center">
        <div className="text-sm text-slate-400 flex items-center gap-2">
          <Activity className="w-4 h-4 animate-spin" /> Loading Disease Case
          Trend Chart...
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white min-h-120 rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-soft hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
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

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full bg-rose-50 text-rose-600 border border-rose-100">
            <AlertCircle className="w-3.5 h-3.5" /> Peak: August (14,280)
          </span>
        </div>
      </div>

      {/* Chart Canvas with SVG 3D Gradients */}
      <div className="h-72 w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={MONTHLY_TREND_DATA}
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
      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-blue-600 shadow-sm" /> 2025
            Recorded Cases
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Surge
            Window (Jul–Sep)
          </span>
        </div>
        <span className="text-[11px] font-medium text-slate-600">
          Source: State Epidemiological Surveillance Network
        </span>
      </div>
    </div>
  );
}
