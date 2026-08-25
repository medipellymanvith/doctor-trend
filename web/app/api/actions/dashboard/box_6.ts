const modelUrl = process.env.BACKEND_URL;

export const getHeatmapData = async (url: string, disease?: string) => {
  const params = new URLSearchParams();
  params.set("url", url);
  if (disease) {
    params.set("disease", disease);
  }

  const endpoint = `${modelUrl}/api/dataset-heatmap?${params.toString()}`;
  const res = await fetch(endpoint);

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Failed to fetch heatmap data: ${res.status} ${errText}`);
  }

  // Returns { "2023": { "Jan": 120, "Feb": 95, ... }, "2024": { ... }, ... }
  return (await res.json()) as Record<string, Record<string, number>>;
};
