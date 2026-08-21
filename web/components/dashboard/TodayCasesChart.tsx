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
import { Clock, TrendingUp } from "lucide-react";
import { TODAY_CASES_DATA } from "@/data/mockData";

const CustomTodayTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-2xl border border-slate-700/80 min-w-[190px] animate-in fade-in duration-150 z-50">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: data.color }}
            />
            <span className="font-bold text-sm text-white">{data.disease}</span>
          </div>
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30">
            Today
          </span>
        </div>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Cases Today:</span>
            <span className="font-bold text-white text-sm">{data.cases}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Critical Admissions:</span>
            <span className="font-semibold text-rose-400">{data.critical}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Day Trend:</span>
            <span
              className={`font-semibold ${
                data.change.startsWith("+") ? "text-rose-400" : "text-emerald-400"
              }`}
            >
              {data.change}
            </span>
          </div>
          <div className="pt-1 text-[10px] text-slate-400 italic">
            {data.time}
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export function TodayCasesChart() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="h-80 w-full rounded-2xl bg-white p-6 border border-slate-200/80 shadow-soft animate-pulse flex items-center justify-center">
        <div className="text-sm text-slate-400">Loading Today&apos;s Cases...</div>
      </div>
    );
  }

  const totalTodayCases = TODAY_CASES_DATA.reduce((acc, curr) => acc + curr.cases, 0);
  const totalCriticalToday = TODAY_CASES_DATA.reduce((acc, curr) => acc + curr.critical, 0);

  return (
    <div className="bg-white h-full rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-soft hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold shadow-sm">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-slate-800 text-base sm:text-lg tracking-tight">
                Today&apos;s Cases
              </h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                Live
              </span>
            </div>
            <p className="text-xs text-slate-500">24-hour real-time epidemic intake</p>
          </div>
        </div>

        <div className="text-right">
          <div className="text-sm font-extrabold text-slate-900">
            {totalTodayCases} <span className="text-xs font-normal text-slate-500">cases</span>
          </div>
          <span className="text-[11px] font-semibold text-rose-600">
            {totalCriticalToday} critical
          </span>
        </div>
      </div>

      {/* Bar Chart */}
      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={TODAY_CASES_DATA}
            margin={{ top: 12, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              {TODAY_CASES_DATA.map((item, index) => (
                <linearGradient
                  key={`todayGrad-${index}`}
                  id={`todayGrad-${index}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor={item.gradientStart} />
                  <stop offset="100%" stopColor={item.gradientEnd} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
            <XAxis
              dataKey="disease"
              tickLine={false}
              axisLine={{ stroke: "#E2E8F0" }}
              tick={{ fill: "#64748B", fontSize: 11, fontWeight: 500 }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              tick={{ fill: "#94A3B8", fontSize: 11 }}
            />
            <Tooltip content={<CustomTodayTooltip />} />
            <Bar dataKey="cases" radius={[6, 6, 0, 0]} maxBarSize={36}>
              {TODAY_CASES_DATA.map((entry, index) => (
                <Cell
                  key={`cell-today-${index}`}
                  fill={`url(#todayGrad-${index})`}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Highlights / Mini Badges */}
      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100">
        <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex flex-col justify-center">
          <span className="text-[10px] text-slate-500 font-medium">Top Vector</span>
          <span className="text-xs font-bold text-rose-600 truncate">Dengue (142)</span>
        </div>
        <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex flex-col justify-center">
          <span className="text-[10px] text-slate-500 font-medium">Critical Ratio</span>
          <span className="text-xs font-bold text-slate-800">
            {((totalCriticalToday / totalTodayCases) * 100).toFixed(1)}%
          </span>
        </div>
        <div className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex flex-col justify-center">
          <span className="text-[10px] text-slate-500 font-medium">Intake Velocity</span>
          <span className="text-xs font-bold text-emerald-600 flex items-center gap-0.5">
            <TrendingUp className="w-3 h-3" /> +8.4/hr
          </span>
        </div>
      </div>
    </div>
  );
}
