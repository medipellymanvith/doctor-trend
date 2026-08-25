const modelUrl = process.env.BACKEND_URL;

const Cases_By_Disease_Url = (
  url: string,
  time_range: string,
  specific_range?: string,
) => {
  const params = new URLSearchParams();

  params.set("url", url);
  params.set("time_range", time_range);

  if (specific_range) {
    params.set("specific_range", specific_range);
  }

  return `${modelUrl}/api/cases-by-disease?${params.toString()}`;
};

export const getCasesByDisease = async (
  url: string,
  time_range: string,
  specific_range?: string,
) => {
  const res = await fetch(
    Cases_By_Disease_Url(url, time_range, specific_range),
  );

  if (!res.ok) {
    const errText = await res.text();

    throw new Error(`Failed to fetch disease cases: ${res.status} ${errText}`);
  }

  return await res.json();
};
