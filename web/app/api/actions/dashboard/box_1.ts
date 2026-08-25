const modelUrl = process.env.BACKEND_URL;

const Disease_Case_Trend_Over_Time = (
  url: string,
  time_range: "Month" | "Year",
  disease?: string,
) => {
  let endpoint = `${modelUrl}/api/monthly-disease?url=${encodeURIComponent(url)}&time_range=${time_range}`;
  if (disease) {
    endpoint += `&disease=${encodeURIComponent(disease)}`;
  }
  return endpoint;
};

export const getMonthlyDisease = async (
  url: string,
  time_range: "Month" | "Year" = "Month",
  disease?: string,
) => {
  const res = await fetch(Disease_Case_Trend_Over_Time(url, time_range, disease));
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to fetch trend data: ${res.status} ${errText}`);
  }
  const data = await res.json();
  return data;
};
