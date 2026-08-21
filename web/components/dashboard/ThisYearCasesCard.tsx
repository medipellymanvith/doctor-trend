"use client";

import React from "react";
import { CalendarRange, TrendingUp, BarChart2 } from "lucide-react";
import { STAT_METRICS } from "@/data/mockData";

export function ThisYearCasesCard() {
  const data = STAT_METRICS.thisYearCases;

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-soft hover:shadow-card-hover transition-all duration-300 relative overflow-hidden group">
      {/* 3D background accent glow */}
      <div className="absolute -right-6 -bottom-6 w-24 h-24 bg-cyan-500/10 rounded-full blur-xl group-hover:scale-125 transition-transform duration-500 pointer-events-none" />

      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
          {data.label}
        </span>
        <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center shadow-sm group-hover:scale-110 group-hover:bg-cyan-600 group-hover:text-white transition-all duration-300">
          <CalendarRange className="w-5 h-5" />
        </div>
      </div>

      <div className="space-y-1">
        <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
          {data.value}
        </h3>

        <div className="flex items-center gap-1.5 pt-1">
          <span className="inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-md bg-rose-50 text-rose-600 border border-rose-100">
            <TrendingUp className="w-3.5 h-3.5" />
            {data.change}
          </span>
          <span className="text-xs text-slate-600 font-medium">
            {data.subtext}
          </span>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100/80 flex items-center justify-between text-[11px] text-slate-600">
        <span>Prev Year Benchmark</span>
        <span className="font-semibold text-slate-700">{data.comparison}</span>
      </div>
    </div>
  );
}
