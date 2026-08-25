"use client";

import React, { useState } from "react";
import { TotalCasesCard } from "@/components/dashboard/TotalCasesCard";
import { TotalDiseasesCard } from "@/components/dashboard/TotalDiseasesCard";
import { TotalLocationsCard } from "@/components/dashboard/TotalLocationsCard";
import { ThisYearCasesCard } from "@/components/dashboard/ThisYearCasesCard";
import { HighestMonthCard } from "@/components/dashboard/HighestMonthCard";
import { DiseaseCaseTrendChart } from "@/components/dashboard/DiseaseCaseTrendChart";
import { CasesByDiseaseChart } from "@/components/dashboard/CasesByDiseaseChart";
import { CasesByGenderChart } from "@/components/dashboard/CasesByGenderChart";
import { CasesByLocationChart } from "@/components/dashboard/CasesByLocationChart";
import { CasesByAgeGroupChart } from "@/components/dashboard/CasesByAgeGroupChart";
import { TodayCasesChart } from "@/components/dashboard/TodayCasesChart";
import { MonthlyHeatmap } from "@/components/dashboard/MonthlyHeatmap";
import { Activity } from "lucide-react";
import { DashboardProvider } from "@/context/dashboardContext";
import { ValuesProvider } from "@/context/values";

export default function DashboardPage() {
  const [activeFilterNotice, setActiveFilterNotice] = useState<string | null>(
    null,
  );

  const handleApplyFilters = (filters: {
    disease: string;
    location: string;
    dateRange: string;
  }) => {
    setActiveFilterNotice(
      `Surveillance filter active: ${filters.disease} in ${filters.location} (${filters.dateRange})`,
    );
  };

  return (
    <div className="space-y-6 pb-12">
      <DashboardProvider>
        <ValuesProvider>
          {/* Page Title & Subtitle Banner */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Disease Trend Analytics
                </h1>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                  Live Feed
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Real-time vector & airborne disease surveillance dashboard •
                State Epidemiological Grid
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-white border border-slate-200/90 px-3 py-2 rounded-xl shadow-xs">
                <Activity className="w-4 h-4 text-emerald-500 animate-pulse" />
                <span className="font-semibold text-slate-700">
                  Epidemiology Grid: Active
                </span>
              </div>
            </div>
          </div>

          {/* Top Filter Bar */}

          {/* Row 1: 5 Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <TotalCasesCard />
            <TotalDiseasesCard />
            <TotalLocationsCard />
          </div>

          {/* Row 2: Charts (Trend Line + Disease Bar + Gender Donut) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Line Chart: Disease Case Trend Over Time */}
            <div className="lg:col-span-6">
              <DiseaseCaseTrendChart />
            </div>

            {/* Horizontal Bar Chart: Cases by Disease */}
            <div className="lg:col-span-6">
              <CasesByDiseaseChart />
            </div>
          </div>

          {/* Row 3: Regional & Demographic Breakdown (Gender + Location + Age Group + Today's Cases) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {/* Donut Chart: Gender Distribution */}
            <div>
              <CasesByGenderChart />
            </div>
            <div>
              <TodayCasesChart />
            </div>
            {/* Vertical Bar Chart: Cases by Location */}
            <div>
              <CasesByLocationChart />
            </div>

            {/* Donut Chart: Cases by Age Group */}
            <div>
              <CasesByAgeGroupChart />
            </div>

            {/* Bar Chart: Today's Cases by Disease */}
          </div>

          {/* Row 4: Monthly Heatmap Matrix */}
          <div>
            <MonthlyHeatmap />
          </div>
        </ValuesProvider>
      </DashboardProvider>
    </div>
  );
}
