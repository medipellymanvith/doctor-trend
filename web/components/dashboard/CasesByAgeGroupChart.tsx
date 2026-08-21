"use client";

import React, { useState, useEffect } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { UserCheck, Shield, Sparkles } from "lucide-react";
import { AGE_GROUP_DISTRIBUTION } from "@/data/mockData";

const CustomAgeTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-2xl border border-slate-700/80 min-w-[190px] animate-in fade-in duration-150 z-50">
        <div className="flex items-center gap-2 pb-1.5 mb-1.5 border-b border-slate-800">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: data.color }}
          />
          <span className="font-bold text-sm text-white">Age: {data.group}</span>
        </div>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Cases Recorded:</span>
            <span className="font-bold text-white">{data.count.toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Total Share:</span>
            <span className="font-semibold text-cyan-300">{data.percentage}%</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export function CasesByAgeGroupChart() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-80 w-full rounded-2xl bg-white p-6 border border-slate-200/80 shadow-soft animate-pulse flex items-center justify-center">
        <div className="text-sm text-slate-400">Loading Age Distribution...</div>
      </div>
    );
  }

  const COLORS = ["#38BDF8", "#3B82F6", "#2563EB", "#6366F1", "#8B5CF6", "#EC4899"];

  return (
    <div className="bg-white h-full rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-soft hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center font-bold shadow-sm">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base sm:text-lg tracking-tight">
              Cases by Age Group
            </h3>
            <p className="text-xs text-slate-500">Demographic cohort breakdown</p>
          </div>
        </div>

        <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
          Peak: 21–30 yrs (26%)
        </span>
      </div>

      {/* Donut Chart */}
      <div className="h-52 w-full relative flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<CustomAgeTooltip />} />
            <Pie
              data={AGE_GROUP_DISTRIBUTION}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
              dataKey="count"
              stroke="#FFFFFF"
              strokeWidth={2.5}
            >
              {AGE_GROUP_DISTRIBUTION.map((entry, index) => (
                <Cell key={`cell-age-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
            Cohorts
          </span>
          <span className="text-lg font-extrabold text-slate-900 leading-none">
            6 Groups
          </span>
          <span className="text-[10px] text-slate-600 font-medium mt-0.5">Demographics</span>
        </div>
      </div>

      {/* Legend with count and percentage */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-3 border-t border-slate-100">
        {AGE_GROUP_DISTRIBUTION.map((item, idx) => (
          <div
            key={item.group}
            className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between"
          >
            <div className="flex items-center gap-1.5 overflow-hidden">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: COLORS[idx] }}
              />
              <span className="text-[11px] font-bold text-slate-700 truncate">
                {item.group}
              </span>
            </div>
            <div className="text-right shrink-0 ml-1">
              <span className="text-xs font-bold text-slate-900">{item.percentage}%</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
