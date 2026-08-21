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
import { Bug, AlertTriangle, ShieldCheck } from "lucide-react";
import { DISEASE_DISTRIBUTION } from "@/data/mockData";

// Custom Tooltip for Disease Horizontal Bar
const CustomDiseaseTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-2xl border border-slate-700/80 min-w-[210px] animate-in fade-in zoom-in-95 duration-150 z-50">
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
            {data.severity} Alert
          </span>
        </div>

        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Total Cases:</span>
            <span className="font-bold text-white text-sm">{data.cases.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Share of Total:</span>
            <span className="font-semibold text-blue-300">{data.percentage}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">YoY Trajectory:</span>
            <span
              className={`font-semibold ${
                data.trend.startsWith("+") ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              {data.trend}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export function CasesByDiseaseChart() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-80 w-full rounded-2xl bg-white p-6 border border-slate-200/80 shadow-soft animate-pulse flex items-center justify-center">
        <div className="text-sm text-slate-400">Loading Cases by Disease Chart...</div>
      </div>
    );
  }

  return (
    <div className="bg-white h-full rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-soft hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-3 pb-3 border-b border-slate-100">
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

        <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100">
          Dengue #1 (38.4k)
        </span>
      </div>

      {/* Horizontal Bar Chart Canvas */}
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            layout="vertical"
            data={DISEASE_DISTRIBUTION}
            margin={{ top: 10, right: 35, left: 15, bottom: 5 }}
            barCategoryGap={8}
          >
            <defs>
              {DISEASE_DISTRIBUTION.map((item, idx) => (
                <linearGradient
                  key={`diseaseGrad-${idx}`}
                  id={`diseaseGrad-${idx}`}
                  x1="0"
                  y1="0"
                  x2="1"
                  y2="0"
                >
                  <stop offset="0%" stopColor={item.gradientStart} />
                  <stop offset="100%" stopColor={item.gradientEnd} />
                </linearGradient>
              ))}
            </defs>

            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />

            <XAxis
              type="number"
              tickLine={false}
              axisLine={{ stroke: "#E2E8F0" }}
              tick={{ fill: "#64748B", fontSize: 11 }}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
            />

            <YAxis
              type="category"
              dataKey="name"
              tickLine={false}
              axisLine={{ stroke: "#E2E8F0" }}
              tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }}
              width={75}
            />

            <Tooltip content={<CustomDiseaseTooltip />} cursor={{ fill: "rgba(241, 245, 249, 0.6)" }} />

            <Bar
              dataKey="cases"
              radius={[0, 8, 8, 0]}
              barSize={20}
              className="transition-all duration-300 hover:opacity-90"
            >
              {DISEASE_DISTRIBUTION.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={`url(#diseaseGrad-${index})`} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Legend & quick summary footer */}
      <div className="mt-2 pt-2.5 border-t border-slate-100 grid grid-cols-3 sm:grid-cols-6 gap-2 text-center text-[11px]">
        {DISEASE_DISTRIBUTION.map((d) => (
          <div key={d.name} className="flex flex-col items-center">
            <span className="font-semibold text-slate-700 truncate w-full">{d.name}</span>
            <span className="text-[10px] text-slate-600 font-bold">{d.percentage}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
