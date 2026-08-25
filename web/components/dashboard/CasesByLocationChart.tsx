"use client";

import React, { useState, useEffect, useContext } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
  Cell,
} from "recharts";
import { MapPin } from "lucide-react";
import { TOP_LOCATIONS } from "@/data/mockData";
import { useDashboardData } from "@/context/dashboardContext";
import { locationMap } from "@/utils/locationMap";
import { renderThreeState } from "./commonTypes/threeStates";
import { useValues } from "@/context/values";

const CustomLocationTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-slate-900/95 backdrop-blur-md text-white p-3.5 rounded-2xl shadow-2xl border border-slate-700/80 min-w-[200px] animate-in fade-in duration-150 z-50">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800">
          <div className="flex items-center gap-1.5 font-bold text-sm text-white">
            <MapPin className="w-3.5 h-3.5 text-blue-400" />
            {data.name}
          </div>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded ${
              data.riskLevel === "Critical"
                ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                : data.riskLevel === "High"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                  : "bg-blue-500/20 text-blue-300 border border-blue-500/30"
            }`}
          >
            {data.riskLevel} Risk
          </span>
        </div>

        <div className="space-y-1 text-xs">
          <div className="flex justify-between">
            <span className="text-slate-400">Recorded Cases:</span>
            <span className="font-bold text-white text-sm">
              {data.cases.toLocaleString()}
            </span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

const renderCustomBarLabel = (props: any) => {
  const { x, y, width, value } = props;
  const formatted = value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value;
  return (
    <text
      x={x + width / 2}
      y={y - 8}
      fill="#1E293B"
      textAnchor="middle"
      fontSize={11}
      fontWeight={700}
    >
      {formatted}
    </text>
  );
};

export function CasesByLocationChart() {
  const [mounted, setMounted] = useState(false);
  const { data, fetchBox, loading, error } = useDashboardData();
  const refined_data = locationMap(data?.casesByLocation || {});
  const [location, setLocation] = useState("");
  const [disease, setDisease] = useState("");
  const Locations = useValues().locations ?? [];
  const Diseases = useValues().diseases ?? [];

  const isNull = refined_data.length === 0 ? true : false;
  const isDiseaseDisable = location || "" ? true : false;
  const isLocationDisable = disease || "" ? true : false;

  useEffect(() => {
    setMounted(true);
  }, []);
  const stateUI = renderThreeState(mounted, loading, error, isNull);
  if (stateUI) {
    return stateUI;
  }

  return (
    <div className="bg-white rounded-2xl p-5 sm:p-6 border border-slate-200/80 shadow-soft hover:shadow-card-hover transition-all duration-300 flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 mb-2 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold shadow-sm">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-base sm:text-lg tracking-tight">
              Cases by Location
            </h3>
            <p className="text-xs text-slate-500">
              Regional outbreak density & cluster volumes
            </p>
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
            fetchBox("4", { box4_location: location, box4_disease: disease })
          }
        >
          update
        </button>
      </div>

      {/* Vertical Bar Chart Canvas */}
      <div className="h-72 w-full mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={refined_data}
            margin={{ top: 22, right: 10, left: -10, bottom: 5 }}
            barCategoryGap={16}
          >
            <defs>
              <linearGradient id="locGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563EB" />
                <stop offset="60%" stopColor="#3B82F6" />
                <stop offset="100%" stopColor="#60A5FA" />
              </linearGradient>

              <linearGradient id="locPeakGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#DC2626" />
                <stop offset="100%" stopColor="#F87171" />
              </linearGradient>

              <linearGradient id="locTealGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0D9488" />
                <stop offset="100%" stopColor="#2DD4BF" />
              </linearGradient>
            </defs>

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#F1F5F9"
            />

            <XAxis
              dataKey="name"
              tickLine={false}
              axisLine={{ stroke: "#E2E8F0" }}
              tick={{ fill: "#334155", fontSize: 12, fontWeight: 600 }}
              dy={6}
            />

            <YAxis
              tickLine={false}
              axisLine={{ stroke: "#E2E8F0" }}
              tick={{ fill: "#64748B", fontSize: 11 }}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
              dx={-5}
            />

            <Tooltip
              content={<CustomLocationTooltip />}
              cursor={{ fill: "rgba(241, 245, 249, 0.6)" }}
            />

            <Bar
              dataKey="cases"
              radius={[8, 8, 0, 0]}
              barSize={32}
              className="transition-all duration-200"
            >
              <LabelList dataKey="cases" content={renderCustomBarLabel} />
              {TOP_LOCATIONS.map((entry, index) => {
                let fillGrad = "url(#locGradient)";
                if (index === 0) fillGrad = "url(#locPeakGradient)";
                else if (index >= 4) fillGrad = "url(#locTealGradient)";
                return <Cell key={`loc-cell-${index}`} fill={fillGrad} />;
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Details */}
      <div className="mt-2 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
        <span className="flex items-center gap-1.5 font-medium">
          <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />{" "}
          {refined_data[0]?.name ? refined_data[0]?.name : "N/A"} has highest
          recorded cases with{" "}
          {refined_data[0]?.cases ? refined_data[0]?.cases : "N/A"} cases
        </span>
      </div>
    </div>
  );
}
