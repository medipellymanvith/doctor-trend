// Mock data for DiseaseTrack – Disease Trend Analytics

export interface DiseaseStat {
  name: string;
  cases: number;
  percentage: number;
  color: string;
  gradientStart: string;
  gradientEnd: string;
  trend: string;
  severity: "Low" | "Moderate" | "High" | "Critical";
}

export interface MonthlyTrend {
  month: string;
  cases: number;
  dengue: number;
  malaria: number;
  typhoid: number;
  influenza: number;
  covid: number;
  cholera: number;
  previousYearCases: number;
}

export interface LocationStat {
  name: string;
  cases: number;
  riskLevel: "Critical" | "High" | "Moderate" | "Low";
  percentage: number;
  fill: string;
}

export interface AgeGroupStat {
  group: string;
  count: number;
  percentage: number;
  color: string;
}

export interface GenderStat {
  gender: string;
  count: number;
  percentage: number;
  color: string;
}

export interface HeatmapCell {
  year: number;
  month: string;
  monthIndex: number;
  cases: number;
  intensity: number; // 0 to 4
  status: "Normal" | "Elevated" | "High Surge" | "Critical Outbreak";
}

// 1. Stat Summary Cards Data
export const STAT_METRICS = {
  totalCases: {
    value: "142,850",
    rawValue: 142850,
    change: "+18.5%",
    isPositive: false, // In disease tracking, an increase in cases is a warning
    subtext: "vs. Previous Year",
    label: "Total Cases",
    timeframe: "All-Time Logged",
  },
  totalDiseases: {
    value: "6",
    change: "+2 Monitored",
    isPositive: true,
    subtext: "Active Surveillance",
    label: "Tracked Diseases",
    highlight: "Dengue & Malaria Alert",
  },
  totalLocations: {
    value: "18",
    change: "+3 Clusters",
    isPositive: false,
    subtext: "Monitored Districts",
    label: "Active Regions",
    highlight: "Hyderabad Peak",
  },
  thisYearCases: {
    value: "84,210",
    rawValue: 84210,
    change: "+12.3%",
    isPositive: false,
    subtext: "YTD Progression",
    label: "This Year Cases",
    comparison: "68,400 in 2024 YTD",
  },
  highestMonth: {
    value: "August",
    cases: "14,280 cases",
    change: "Monsoon Surge Peak",
    isPositive: false,
    subtext: "Seasonal Spike Detected",
    label: "Highest Month Peak",
    risk: "Critical",
  },
};

// 2. Trend Over Time (12 Months)
export const MONTHLY_TREND_DATA: MonthlyTrend[] = [
  {
    month: "Jan",
    cases: 4800,
    dengue: 800,
    malaria: 650,
    typhoid: 950,
    influenza: 1400,
    covid: 800,
    cholera: 200,
    previousYearCases: 4200,
  },
  {
    month: "Feb",
    cases: 5400,
    dengue: 950,
    malaria: 720,
    typhoid: 1100,
    influenza: 1530,
    covid: 850,
    cholera: 250,
    previousYearCases: 4600,
  },
  {
    month: "Mar",
    cases: 6900,
    dengue: 1200,
    malaria: 980,
    typhoid: 1450,
    influenza: 1820,
    covid: 1100,
    cholera: 350,
    previousYearCases: 5800,
  },
  {
    month: "Apr",
    cases: 7800,
    dengue: 1450,
    malaria: 1200,
    typhoid: 1700,
    influenza: 1950,
    covid: 1150,
    cholera: 350,
    previousYearCases: 6400,
  },
  {
    month: "May",
    cases: 8900,
    dengue: 1800,
    malaria: 1550,
    typhoid: 2100,
    influenza: 1750,
    covid: 1250,
    cholera: 450,
    previousYearCases: 7100,
  },
  {
    month: "Jun",
    cases: 10400,
    dengue: 2600,
    malaria: 2100,
    typhoid: 2400,
    influenza: 1500,
    covid: 1200,
    cholera: 600,
    previousYearCases: 8900,
  },
  {
    month: "Jul",
    cases: 12600,
    dengue: 3900,
    malaria: 2900,
    typhoid: 2700,
    influenza: 1300,
    covid: 1100,
    cholera: 700,
    previousYearCases: 10500,
  },
  {
    month: "Aug",
    cases: 14280,
    dengue: 4950,
    malaria: 3450,
    typhoid: 2850,
    influenza: 1280,
    covid: 950,
    cholera: 800,
    previousYearCases: 11800,
  },
  {
    month: "Sep",
    cases: 13100,
    dengue: 4400,
    malaria: 3100,
    typhoid: 2600,
    influenza: 1350,
    covid: 1000,
    cholera: 650,
    previousYearCases: 11200,
  },
  {
    month: "Oct",
    cases: 11200,
    dengue: 3500,
    malaria: 2500,
    typhoid: 2300,
    influenza: 1450,
    covid: 950,
    cholera: 500,
    previousYearCases: 9800,
  },
  {
    month: "Nov",
    cases: 8300,
    dengue: 2100,
    malaria: 1600,
    typhoid: 1800,
    influenza: 1550,
    covid: 900,
    cholera: 350,
    previousYearCases: 7200,
  },
  {
    month: "Dec",
    cases: 6200,
    dengue: 1200,
    malaria: 950,
    typhoid: 1350,
    influenza: 1650,
    covid: 800,
    cholera: 250,
    previousYearCases: 5400,
  },
];

// 3. Cases by Disease
export const DISEASE_DISTRIBUTION: DiseaseStat[] = [
  {
    name: "Dengue",
    cases: 38450,
    percentage: 26.9,
    color: "#EF4444",
    gradientStart: "#F87171",
    gradientEnd: "#DC2626",
    trend: "+24.2%",
    severity: "Critical",
  },
  {
    name: "Malaria",
    cases: 29650,
    percentage: 20.8,
    color: "#F97316",
    gradientStart: "#FB923C",
    gradientEnd: "#EA580C",
    trend: "+14.5%",
    severity: "High",
  },
  {
    name: "Typhoid",
    cases: 25800,
    percentage: 18.1,
    color: "#F59E0B",
    gradientStart: "#FBBF24",
    gradientEnd: "#D97706",
    trend: "+8.3%",
    severity: "High",
  },
  {
    name: "Influenza",
    cases: 21400,
    percentage: 15.0,
    color: "#3B82F6",
    gradientStart: "#60A5FA",
    gradientEnd: "#2563EB",
    trend: "-5.1%",
    severity: "Moderate",
  },
  {
    name: "COVID-19",
    cases: 19800,
    percentage: 13.9,
    color: "#8B5CF6",
    gradientStart: "#A78BFA",
    gradientEnd: "#7C3AED",
    trend: "-12.4%",
    severity: "Moderate",
  },
  {
    name: "Cholera",
    cases: 7750,
    percentage: 5.3,
    color: "#06B6D4",
    gradientStart: "#22D3EE",
    gradientEnd: "#0891B2",
    trend: "+3.2%",
    severity: "Low",
  },
];

// 4. Cases by Gender
export const GENDER_DISTRIBUTION: GenderStat[] = [
  { gender: "Male", count: 77139, percentage: 54.0, color: "#2563EB" },
  { gender: "Female", count: 65711, percentage: 46.0, color: "#EC4899" },
];

// 5. Top 6 Locations
export const TOP_LOCATIONS: LocationStat[] = [
  {
    name: "Hyderabad",
    cases: 48200,
    riskLevel: "Critical",
    percentage: 33.7,
    fill: "#2563EB",
  },
  {
    name: "Warangal",
    cases: 28400,
    riskLevel: "High",
    percentage: 19.9,
    fill: "#3B82F6",
  },
  {
    name: "Karimnagar",
    cases: 22150,
    riskLevel: "High",
    percentage: 15.5,
    fill: "#60A5FA",
  },
  {
    name: "Nizamabad",
    cases: 18900,
    riskLevel: "Moderate",
    percentage: 13.2,
    fill: "#93C5FD",
  },
  {
    name: "Khammam",
    cases: 14300,
    riskLevel: "Moderate",
    percentage: 10.0,
    fill: "#0D9488",
  },
  {
    name: "Medak",
    cases: 10900,
    riskLevel: "Low",
    percentage: 7.6,
    fill: "#14B8A6",
  },
];

// 6. Age Group Breakdown
export const AGE_GROUP_DISTRIBUTION: AgeGroupStat[] = [
  { group: "0–10 yrs", count: 18570, percentage: 13.0, color: "#38BDF8" },
  { group: "11–20 yrs", count: 24285, percentage: 17.0, color: "#3B82F6" },
  { group: "21–30 yrs", count: 37141, percentage: 26.0, color: "#2563EB" },
  { group: "31–40 yrs", count: 29999, percentage: 21.0, color: "#6366F1" },
  { group: "41–50 yrs", count: 20000, percentage: 14.0, color: "#8B5CF6" },
  { group: "51+ yrs", count: 12855, percentage: 9.0, color: "#EC4899" },
];

export interface TodayCaseStat {
  disease: string;
  cases: number;
  critical: number;
  time: string;
  change: string;
  color: string;
  gradientStart: string;
  gradientEnd: string;
}

// Today's Real-time Cases Breakdown (Hourly / Disease grouping)
export const TODAY_CASES_DATA: TodayCaseStat[] = [
  {
    disease: "Dengue",
    cases: 142,
    critical: 18,
    time: "Updated 10m ago",
    change: "+14%",
    color: "#EF4444",
    gradientStart: "#F87171",
    gradientEnd: "#DC2626",
  },
  {
    disease: "Malaria",
    cases: 98,
    critical: 8,
    time: "Updated 25m ago",
    change: "+6%",
    color: "#F97316",
    gradientStart: "#FB923C",
    gradientEnd: "#EA580C",
  },
  {
    disease: "Typhoid",
    cases: 76,
    critical: 5,
    time: "Updated 15m ago",
    change: "-3%",
    color: "#F59E0B",
    gradientStart: "#FBBF24",
    gradientEnd: "#D97706",
  },
  {
    disease: "Influenza",
    cases: 64,
    critical: 2,
    time: "Updated 5m ago",
    change: "-8%",
    color: "#3B82F6",
    gradientStart: "#60A5FA",
    gradientEnd: "#2563EB",
  },
  {
    disease: "COVID-19",
    cases: 41,
    critical: 4,
    time: "Updated 30m ago",
    change: "-12%",
    color: "#8B5CF6",
    gradientStart: "#A78BFA",
    gradientEnd: "#7C3AED",
  },
  {
    disease: "Cholera",
    cases: 19,
    critical: 3,
    time: "Updated 40m ago",
    change: "+2%",
    color: "#06B6D4",
    gradientStart: "#22D3EE",
    gradientEnd: "#0891B2",
  },
];

export const TODAY_HOURLY_CASES = [
  { hour: "06:00", cases: 18, critical: 2 },
  { hour: "08:00", cases: 35, critical: 4 },
  { hour: "10:00", cases: 68, critical: 8 },
  { hour: "12:00", cases: 94, critical: 11 },
  { hour: "14:00", cases: 82, critical: 9 },
  { hour: "16:00", cases: 76, critical: 5 },
  { hour: "18:00", cases: 67, critical: 7 },
];

// 7. Monthly Heatmap Data (4 Years x 12 Months)
export const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

export const HEATMAP_YEARS = [2023, 2024, 2025, 2026];

export const HEATMAP_DATA: Record<number, number[]> = {
  2023: [
    3200, 3600, 4800, 5200, 6100, 7800, 9400, 10800, 9600, 7900, 5800, 4100,
  ],
  2024: [
    4200, 4600, 5800, 6400, 7100, 8900, 10500, 11800, 11200, 9800, 7200, 5400,
  ],
  2025: [
    4800, 5400, 6900, 7800, 8900, 10400, 12600, 14280, 13100, 11200, 8300, 6200,
  ],
  2026: [
    5100, 5850, 7200, 8300, 9400, 11200, 13500, 15100, 13900, 11800, 8700, 6600,
  ],
};

// Heatmap Color scale function
export function getHeatmapColor(value: number): {
  bg: string;
  text: string;
  label: string;
} {
  if (value < 4500) {
    return {
      bg: "bg-blue-50 hover:bg-blue-100 border-blue-100",
      text: "text-blue-700",
      label: "Low",
    };
  } else if (value < 7000) {
    return {
      bg: "bg-blue-200 hover:bg-blue-300 border-blue-200",
      text: "text-blue-900",
      label: "Moderate",
    };
  } else if (value < 10000) {
    return {
      bg: "bg-blue-400 hover:bg-blue-500 border-blue-300",
      text: "text-white font-medium",
      label: "Elevated",
    };
  } else if (value < 13000) {
    return {
      bg: "bg-indigo-600 hover:bg-indigo-700 border-indigo-500",
      text: "text-white font-semibold",
      label: "High Surge",
    };
  } else {
    return {
      bg: "bg-rose-600 hover:bg-rose-700 border-rose-500",
      text: "text-white font-bold",
      label: "Critical Peak",
    };
  }
}

// 8. Locations List
export const LOCATIONS_LIST = [
  "Hyderabad",
  "Warangal",
  "Karimnagar",
  "Nizamabad",
  "Khammam",
  "Medak",
  "Nalgonda",
  "Mahbubnagar",
  "Adilabad",
];

// 9. Diseases List
export const DISEASES_LIST = [
  "Dengue",
  "Malaria",
  "Typhoid",
  "Influenza",
  "COVID-19",
  "Cholera",
  "Chikungunya",
  "Zika Virus",
  "Other",
];

// 10. Sample Pre-packaged CSV string
export const SAMPLE_CSV_CONTENT = `patient_id,name,age,gender,disease,location,month,year,severity,status
PT-1001,John Doe,34,Male,Dengue,Hyderabad,Aug,2025,Severe,Under Observation
PT-1002,Priya Sharma,27,Female,Malaria,Warangal,Aug,2025,Moderate,Recovering
PT-1003,Ramesh Kumar,45,Male,Typhoid,Karimnagar,Jul,2025,Moderate,Discharged
PT-1004,Fatima Begum,19,Female,Influenza,Nizamabad,Sep,2025,Mild,Outpatient
PT-1005,Sunil Verma,52,Male,COVID-19,Hyderabad,Jan,2025,Moderate,Recovered
PT-1006,Ananya Reddy,8,Female,Dengue,Khammam,Aug,2025,Severe,Admitted
PT-1007,Mohammed Ali,61,Male,Cholera,Medak,Jun,2025,Critical,ICU
PT-1008,Kavitha Rao,38,Female,Malaria,Hyderabad,Jul,2025,Mild,Outpatient
PT-1009,Vikram Singh,29,Male,Typhoid,Warangal,Aug,2025,Moderate,Recovering
PT-1010,Deepa Nair,41,Female,Influenza,Karimnagar,Nov,2025,Mild,Discharged
PT-1011,Srikanth Goud,23,Male,Dengue,Hyderabad,Aug,2025,High,Admitted
PT-1012,Lakshmi Bai,67,Female,COVID-19,Nizamabad,Feb,2025,Severe,Recovered
PT-1013,Suresh Reddy,31,Male,Malaria,Warangal,Sep,2025,Moderate,Outpatient
PT-1014,Ayesha Khan,12,Female,Dengue,Hyderabad,Aug,2025,High,Under Observation
PT-1015,Rajesh Patel,49,Male,Cholera,Khammam,Jul,2025,Moderate,Discharged`;

// 12. Mock AI Copilot Knowledge Responses
export const AI_KNOWLEDGE_BASE: Record<string, string> = {
  peak: `**Peak Season Epidemiological Analysis:**
• **Primary Surge Period:** August – September exhibits the highest transmission surge (peak of 14,280 cases in August).
• **Dominant Vector Diseases:** Dengue (38,450 total cases, +24.2% YoY) and Malaria (29,650 cases) correlate strongly with post-monsoon water stagnation.
• **Action Recommendation:** Intensify larval source reduction and vector fogging in Hyderabad and Warangal hotspots 3 weeks prior to July peak.`,

  dengue: `**Dengue Burden & Geographic Distribution:**
• **Total Dengue Cases:** 38,450 (26.9% of all disease incidents).
• **Highest Density Zone:** Hyderabad accounts for 48,200 total cases with over 42% attributed to vector-borne Dengue.
• **Hospitalization Rate:** 18.2% categorized as Severe or High Alert requiring platelet monitoring.
• **Clinical Protocol:** Recommend activating NS1 antigen rapid screening camps in high-density urban wards.`,

  august: `**August Case Spike Diagnostics:**
• **Monthly Volume:** 14,280 cases (approx. 10% of annual caseload in 31 days).
• **Key Drivers:** Overlapping transmission windows for Dengue (4,950 cases) and Malaria (3,450 cases) following monsoon downpours.
• **Age Demographics:** 21–30 age group represents highest vulnerability (26.0%) due to daily work commute exposure.`,

  prevention: `**Clinical & Public Health Action Plan:**
1. **Targeted Vector Control:** Deploy larvicides in top 3 clusters: Hyderabad, Warangal, and Karimnagar.
2. **Hospital Bed Readiness:** Allocate dedicated dengue/typhoid isolation units in district tertiary centers before Q3.
3. **Public Advisory:** Issue fever surveillance alerts for symptoms persisting >48 hours with warning signs of thrombocytopenia.
4. **Community Screening:** Mobile diagnostic vans for remote areas in Khammam & Medak.`,

  default: `**DiseaseTrack Epidemiological Insight:**
Based on current surveillance of 142,850 logged cases across 18 monitored zones:
• **Overall Trend:** Total cases are up +18.5% YoY, primarily fueled by urban vector transmission.
• **Gender Split:** 54.0% Male vs 46.0% Female cases recorded.
• **Highest Impact Area:** Hyderabad (48,200 cases), followed by Warangal (28,400 cases).
• Let me know if you would like deeper breakdowns by demographic age groups, monthly heatmaps, or specific disease pathogens.`,
};
