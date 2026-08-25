const modelUrl = process.env.BACKEND_URL;

export const Cases_By_Age_Url = (
  url: string,
  disease?: string,
  location?: string,
) => {
  const params = new URLSearchParams();
  params.set("url", url);
  if (disease) {
    params.set("disease", disease);
  }
  if (location) {
    params.set("location", location);
  }

  return `${modelUrl}/api/case-by-ages?${params.toString()}`;
};

export const getCasesByAgeGroup = async (
  url: string,
  disease?: string,
  location?: string,
) => {
  const endpoint = Cases_By_Age_Url(url, disease, location);

  const res = await fetch(endpoint);

  if (!res.ok) {
    const errText = await res.text();

    throw new Error(
      `Failed to fetch cases by age group: ${res.status} ${errText}`,
    );
  }

  return await res.json();
};
