import { GenderRes } from "@/app/api/actions/dashboard/box_3";
import { createContext, useContext, useEffect, useState, useCallback } from "react";

interface DashboardData {
  trendOverTime: Record<string, number>;
  casesByDisease: Record<string, number>;
  casesByGender: GenderRes;
  casesByLocation: Record<string, number>;
  casesByAgeGroup: Record<string, number>;
  heatmapData: Record<string, Record<string, number>>;
}

interface DashboardContextType {
  data: DashboardData | null;
  loading: boolean;
  error: any;
  datasetId: string | null;
  setDatasetId: (id: string | null) => void;
  fetchBox: (
    box: "1" | "2" | "3" | "4" | "5" | "6",
    params?: Record<string, string>,
  ) => Promise<void>;
  refetchDashboard: (force?: boolean) => Promise<void>;
}

export const DashboardContext = createContext<DashboardContextType | undefined>(
  undefined,
);

const getDashboardCacheKey = (id: string | null) =>
  `cortex_dashboard_cache_${id || "default"}`;

export const DashboardProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<any>(null);
  const [datasetId, setDatasetIdState] = useState<string | null>(null);

  // Initialize datasetId and load cached dashboard data immediately
  useEffect(() => {
    try {
      const storedId = localStorage.getItem("active_dataset_id");
      if (storedId) {
        setDatasetIdState(storedId);
      }

      const cacheKey = getDashboardCacheKey(storedId);
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) {
          setData(parsed);
          setLoading(false);
        }
      }
    } catch (e) {
      console.error("Error reading initial dashboard cache:", e);
    }
  }, []);

  const setDatasetId = (id: string | null) => {
    setDatasetIdState(id);
    if (id) {
      localStorage.setItem("active_dataset_id", id);
    } else {
      localStorage.removeItem("active_dataset_id");
    }

    // Try loading cache for the new dataset ID immediately
    try {
      const cached = localStorage.getItem(getDashboardCacheKey(id));
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === "object" && Object.keys(parsed).length > 0) {
          setData(parsed);
          setLoading(false);
          return;
        }
      }
    } catch (e) {
      console.error("Error loading cached dataset on switch:", e);
    }

    // Only if no cache exists for this new dataset, fetch from backend
    fetchInitialData(id, true);
  };

  const fetchInitialData = useCallback(
    async (activeId: string | null, force: boolean = false) => {
      try {
        // 1. If cache exists and force is false, load from localStorage and DO NOT hit network
        if (!force && typeof window !== "undefined") {
          const cached = localStorage.getItem(getDashboardCacheKey(activeId));
          if (cached) {
            try {
              const parsed = JSON.parse(cached);
              if (
                parsed &&
                typeof parsed === "object" &&
                Object.keys(parsed).length > 0
              ) {
                setData(parsed);
                setLoading(false);
                return; // STOP! Serve strictly from localStorage without calling Python!
              }
            } catch (e) {
              console.error("Failed to parse cached dashboard data:", e);
            }
          }
        }

        setLoading(true);
        const queryParams = new URLSearchParams();
        if (activeId) {
          queryParams.set("datasetId", activeId);
        }
        const queryString = queryParams.toString();
        const res = await fetch(
          `/api/dashboard${queryString ? `?${queryString}` : ""}`,
        );
        if (!res.ok) {
          throw new Error("Failed to fetch dashboard");
        }
        const result: DashboardData = await res.json();
        setData(result);

        // Save to localStorage
        try {
          localStorage.setItem(
            getDashboardCacheKey(activeId),
            JSON.stringify(result),
          );
        } catch (saveErr) {
          console.error("Error saving dashboard data to localStorage:", saveErr);
        }
      } catch (error) {
        setError(error);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    fetchInitialData(datasetId, false);
  }, [datasetId, fetchInitialData]);

  const fetchBox = async (
    box: "1" | "2" | "4" | "3" | "5" | "6",
    params: Record<string, string> = {},
  ) => {
    try {
      setError(null);
      const searchParams = new URLSearchParams({
        box,
        ...(datasetId ? { datasetId } : {}),
        ...params,
      });
      const res = await fetch(`/api/dashboard?${searchParams.toString()}`);
      if (!res.ok) {
        throw new Error(`Failed to fetch box ${box}`);
      }
      const result = await res.json();
      setData((previous) => {
        const updated = previous ? { ...previous, ...result } : result;
        try {
          localStorage.setItem(
            getDashboardCacheKey(datasetId),
            JSON.stringify(updated),
          );
        } catch (saveErr) {
          console.error("Error saving box update to localStorage:", saveErr);
        }
        return updated;
      });
    } catch (error) {
      setError(error);
    }
  };

  return (
    <DashboardContext.Provider
      value={{
        data,
        loading,
        error,
        datasetId,
        setDatasetId,
        fetchBox,
        refetchDashboard: (force = true) => fetchInitialData(datasetId, force),
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboardData = () => {
  const context = useContext(DashboardContext);

  if (!context) {
    throw new Error("useDashboardData must be used within DashboardProvider");
  }

  return context;
};
