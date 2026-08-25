"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { LOCATIONS_LIST, DISEASES_LIST } from "@/data/mockData";

export interface FilterValuesData {
  locations: string[];
  diseases: string[];
  rangeData: string[];
  years: string[];
  months: string[];
  ageGroups: string[];
}

export interface ValuesContextType {
  locations: string[];
  diseases: string[];
  rangeData: string[];
  years: string[];
  months: string[];
  ageGroups: string[];
  totalLocations: number;
  totalDiseases: number;
  loading: boolean;
  error: any;
  refetch: (force?: boolean) => Promise<void>;
}

export const ValuesContext = createContext<ValuesContextType | undefined>(undefined);

const getFilterValuesCacheKey = (id: string | null) =>
  `cortex_filter_values_cache_${id || "default"}`;

export function ValuesProvider({ children }: { children: React.ReactNode }) {
  const [locations, setLocations] = useState<string[]>(LOCATIONS_LIST);
  const [diseases, setDiseases] = useState<string[]>(DISEASES_LIST);
  const [years, setYears] = useState<string[]>(["2024", "2025", "2026"]);
  const [months, setMonths] = useState<string[]>([
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ]);
  const [ageGroups, setAgeGroups] = useState<string[]>(["Kid", "Youth", "Adult", "Senior"]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<any>(null);

  // Initialize from cache immediately on mount
  useEffect(() => {
    try {
      const activeDatasetId = typeof window !== "undefined"
        ? localStorage.getItem("active_dataset_id")
        : null;

      const cached = localStorage.getItem(getFilterValuesCacheKey(activeDatasetId));
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed.locations && parsed.locations.length > 0) setLocations(parsed.locations);
        if (parsed.diseases && parsed.diseases.length > 0) setDiseases(parsed.diseases);
        if (parsed.years && parsed.years.length > 0) setYears(parsed.years);
        if (parsed.months && parsed.months.length > 0) setMonths(parsed.months);
        if (parsed.ageGroups && parsed.ageGroups.length > 0) setAgeGroups(parsed.ageGroups);
        setLoading(false);
      }
    } catch (e) {
      console.error("Error reading initial values cache:", e);
    }
  }, []);

  const fetchValues = useCallback(async (force: boolean = false) => {
    try {
      const activeDatasetId = typeof window !== "undefined"
        ? localStorage.getItem("active_dataset_id")
        : null;

      // 1. If cache exists and force is false, serve strictly from localStorage without network call
      if (!force && typeof window !== "undefined") {
        const cached = localStorage.getItem(getFilterValuesCacheKey(activeDatasetId));
        if (cached) {
          try {
            const parsed = JSON.parse(cached);
            if (parsed && typeof parsed === "object") {
              if (parsed.locations?.length > 0) setLocations(parsed.locations);
              if (parsed.diseases?.length > 0) setDiseases(parsed.diseases);
              if (parsed.years?.length > 0) setYears(parsed.years);
              if (parsed.months?.length > 0) setMonths(parsed.months);
              if (parsed.ageGroups?.length > 0) setAgeGroups(parsed.ageGroups);
              setLoading(false);
              return; // STOP! No network call
            }
          } catch (e) {
            console.error("Failed to parse filter values cache:", e);
          }
        }
      }

      const queryParams = new URLSearchParams();
      if (activeDatasetId) {
        queryParams.set("datasetId", activeDatasetId);
      }

      const res = await fetch(`/api/unique-col?${queryParams.toString()}`);
      if (!res.ok) {
        throw new Error(`Failed to fetch unique values: ${res.status}`);
      }

      const data = await res.json();

      if (data.locations && Array.isArray(data.locations) && data.locations.length > 0) {
        setLocations(data.locations);
      }
      if (data.diseases && Array.isArray(data.diseases) && data.diseases.length > 0) {
        setDiseases(data.diseases);
      }
      if (data.years && Array.isArray(data.years) && data.years.length > 0) {
        setYears(data.years);
      }
      if (data.months && Array.isArray(data.months) && data.months.length > 0) {
        setMonths(data.months);
      }
      if (data.ageGroups && Array.isArray(data.ageGroups) && data.ageGroups.length > 0) {
        setAgeGroups(data.ageGroups);
      }

      // Persist values to localStorage
      try {
        localStorage.setItem(
          getFilterValuesCacheKey(activeDatasetId),
          JSON.stringify(data),
        );
      } catch (saveErr) {
        console.error("Error saving filter values to localStorage:", saveErr);
      }
    } catch (err) {
      console.error("ValuesProvider fetch error:", err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchValues(false);
  }, [fetchValues]);

  return (
    <ValuesContext.Provider
      value={{
        locations,
        diseases,
        rangeData: years.length > 0 ? years : months,
        years,
        months,
        ageGroups,
        totalLocations: locations.length,
        totalDiseases: diseases.length,
        loading,
        error,
        refetch: (force = true) => fetchValues(force),
      }}
    >
      {children}
    </ValuesContext.Provider>
  );
}

export function useValues(): ValuesContextType {
  const context = useContext(ValuesContext);
  if (!context) {
    throw new Error("useValues must be used within a ValuesProvider");
  }
  return context;
}
