"use client";

import React, { useState, useEffect } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import { UserCheck } from "lucide-react";
import { useDashboardData } from "@/context/dashboardContext";
import { ageDataMap } from "@/utils/ageDataMap";
import { renderThreeState } from "./commonTypes/threeStates";
import { useValues } from "@/context/values";
const COLORS = [
  "#38BDF8",
  "#3B82F6",
  "#2563EB",
  "#6366F1",
  "#8B5CF6",
  "#EC4899",
];

const CustomAgeTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 z-[990] backdrop-blur-md text-white p-3.5 rounded-2xl shadow-2xl border border-slate-700/80 min-w-47.5 animate-in fade-in duration-150">
        <div className="flex items-center gap-2 pb-1.5 mb-1.5 border-b border-slate-800">
          <span
            className="w-2.5 h-2.5 rounded-full"
            style={{ backgroundColor: data.color }}
          />
          <span className="font-bold text-sm text-white">Age: {data.age}</span>
        </div>
        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Cases Recorded:</span>
            <span className="font-bold text-white">
              {data.count.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export function CasesByAgeGroupChart() {
  const [mounted, setMounted] = useState(false);
  const { data, loading, error, fetchBox } = useDashboardData();
  const [location, setLocation] = useState("");
  const [disease, setDisease] = useState("");
  const AgeData = data?.casesByAgeGroup;
  const refined_data = ageDataMap(AgeData || {});
  const isNull = refined_data.ageData.length === 0 ? true : false;
  const isDiseaseDisable = location || "" ? true : false;
  const isLocationDisable = disease || "" ? true : false;
  const Locations = useValues().locations ?? [];
  const Diseases = useValues().diseases ?? [];

  useEffect(() => {
    setMounted(true);
  }, []);
  const stateUI = renderThreeState(mounted, loading, error, isNull);
  if (stateUI) return stateUI;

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
            <p className="text-xs text-slate-500"></p>
          </div>
        </div>
      </div>
      <div className="flex gap-2 mt-1 mb-2">
        <div className="flex items-center gap-2">
          <label
            htmlFor="Location"
            className="text-sm font-medium text-gray-600"
          >
            Location:
          </label>

          <select
            id="Location"
            value={location}
            disabled={isLocationDisable}
            onChange={(e) => {
              const value = e.target.value;
              setLocation(value);
            }}
            className={`rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-blue-500 ${isLocationDisable ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <option value={""}>All</option>
            {Locations?.map((i) => (
              <option value={i} key={i}>
                {i}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label
            htmlFor="Disease"
            className="text-sm font-medium text-gray-600"
          >
            Disease:
          </label>

          <select
            id="Disease"
            value={disease}
            disabled={isDiseaseDisable}
            onChange={(e) => {
              const value = e.target.value;
              setDisease(value);
            }}
            className={`rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-medium outline-none focus:border-blue-500 ${isDiseaseDisable ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            <option value={""}>All</option>
            {Diseases?.map((i) => (
              <option value={i} key={i}>
                {i}
              </option>
            ))}
          </select>
        </div>
        <button
          className="ml-auto bg-green-800 shadow-lg px-1.5 text-sm rounded-md font-semibold text-white cursor-pointer active:shadow"
          onClick={() =>
            fetchBox("5", { box5_location: location, box5_disease: disease })
          }
        >
          update
        </button>
      </div>

      {/* Donut Chart */}
      <div className="h-52 w-full relative flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<CustomAgeTooltip />} />
            <Pie
              data={refined_data.ageData}
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={80}
              paddingAngle={3}
              dataKey="count"
              stroke="#FFFFFF"
              strokeWidth={2.5}
            >
              {refined_data.ageData.map((entry: any, index: any) => (
                <Cell
                  key={`cell-age-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-[10px] font-bold text-slate-600 uppercase tracking-wider">
            Age Groups
          </span>
          <span className="text-lg font-extrabold text-slate-900 leading-none">
            {refined_data.TotalCases || "N/A"} cases
          </span>
        </div>
      </div>

      {/* Legend with count and percentage */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-3 border-t border-slate-100">
        {refined_data.ageData.map((item, idx) => (
          <div
            key={item.age}
            className="p-2 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between"
          >
            <div className="flex items-center gap-1.5 overflow-hidden">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: COLORS[idx] }}
              />
              <span className="text-[11px] font-bold text-slate-700 truncate">
                {item.age}
              </span>
            </div>
            <div className="text-right shrink-0 ml-1">
              <span className="text-xs font-bold text-slate-900">
                {item.count} cases
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
