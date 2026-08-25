"use client";

import React, { useState, useEffect } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { Users2, UserCheck } from "lucide-react";
import { useDashboardData } from "@/context/dashboardContext";
import { renderThreeState } from "./commonTypes/threeStates";
import { useGenderMap } from "@/utils/useGenderMap";
import { GENDER_DISTRIBUTION } from "@/data/mockData";
import { useValues } from "@/context/values";

const CustomGenderTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-2xl border border-slate-700/80 min-w-[170px] animate-in fade-in duration-150 z-50">
        <div className="flex items-center gap-2 pb-1.5 mb-1.5 border-b border-slate-800">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: data.color }}
          />
          <span className="font-bold text-sm text-white">
            {data.gender} Patients
          </span>
        </div>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Total Cases:</span>
            <span className="font-bold text-white">
              {data.count.toLocaleString()}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-400">Proportion:</span>
            <span className="font-semibold text-blue-300">
              {data.percentage}%
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export function CasesByGenderChart() {
  const [mounted, setMounted] = useState(false);
  const { data, loading, error, fetchBox } = useDashboardData();
  const GenderData = data?.casesByGender;
  const refined_Data = useGenderMap(GenderData);
  const isNull = refined_Data?.length === 0;
  const [disease, setDisease] = useState("");
  const allDisease = useValues().diseases ?? [];
  const totalCases =
    refined_Data?.reduce((acc, item) => acc + item.count, 0) ?? 0;
  useEffect(() => {
    setMounted(true);
  }, []);
  const stateUI = renderThreeState(mounted, loading, error, isNull);
  if (stateUI) {
    return stateUI;
  }

  return (
    <div className="bg-white h-full rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-soft hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold shadow-sm">
            <Users2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base sm:text-lg tracking-tight">
              Cases by Gender
            </h3>
            <p className="text-xs text-slate-500">
              Demographic distribution split
            </p>
          </div>
        </div>

        <span className="text-xs flex gap-1 font-semibold text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
          <span>
            {refined_Data?.find((i) => i.gender === "Male")?.percentage}%
          </span>
          :
          <span>
            {refined_Data?.find((i) => i.gender === "Female")?.percentage}%
          </span>
        </span>
      </div>
      <div className="flex gap-2 mt-1 mb-2">
        <div className="flex items-center gap-2">
          <label
            htmlFor="time-range"
            className="text-sm font-medium text-gray-600"
          >
            Disease:
          </label>

          <select
            id="time-range"
            value={disease}
            onChange={(e) => {
              const value = e.target.value as "Month" | "Year";
              setDisease(value);
            }}
            className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-blue-500"
          >
            <option value={""}>All</option>
            {allDisease?.map((i) => (
              <option value={i} key={i}>
                {i}
              </option>
            ))}
          </select>
        </div>
        <button
          className="ml-auto bg-green-800 shadow-lg px-1.5 text-sm rounded-md font-semibold text-white cursor-pointer active:shadow"
          onClick={() => fetchBox("3", { box3_disease: disease })}
        >
          update
        </button>
      </div>

      {/* Donut Chart with Center Total Stat */}
      <div className="h-56 w-full relative flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <defs>
              <linearGradient id="maleGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#2563EB" />
              </linearGradient>
              <linearGradient id="femaleGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F472B6" />
                <stop offset="100%" stopColor="#DB2777" />
              </linearGradient>
            </defs>

            <Tooltip content={<CustomGenderTooltip />} />

            <Pie
              data={refined_Data ? refined_Data : GENDER_DISTRIBUTION}
              cx="50%"
              cy="50%"
              innerRadius={62}
              outerRadius={88}
              paddingAngle={4}
              dataKey="count"
              stroke="#FFFFFF"
              strokeWidth={3}
            >
              <Cell fill="url(#maleGrad)" />
              <Cell fill="url(#femaleGrad)" />
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Center Total Count Overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
            Total Cases
          </span>
          <span className="text-xl font-extrabold text-slate-900 leading-tight">
            {totalCases ?? 0}
          </span>
          <span className="text-[10px] text-slate-600 font-medium">
            Recorded
          </span>
        </div>
      </div>

      {/* Custom Legend Section */}
      <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
        {refined_Data?.map((item, idx) => (
          <div
            key={item.gender}
            className={`p-2.5 rounded-xl border flex items-center justify-between ${
              item.gender === "Male"
                ? "bg-blue-50/50 border-blue-100"
                : "bg-pink-50/50 border-pink-100"
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className="w-3 h-3 rounded-full shrink-0 shadow-xs"
                style={{ backgroundColor: item.color }}
              />
              <div>
                <p className="text-xs font-bold text-slate-800">
                  {item.gender}
                </p>
                <p className="text-[11px] text-slate-500 font-medium">
                  {item.count.toLocaleString()}
                </p>
              </div>
            </div>
            <span
              className={`text-sm font-extrabold ${
                item.gender === "Male" ? "text-blue-600" : "text-pink-600"
              }`}
            >
              {item.percentage}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
