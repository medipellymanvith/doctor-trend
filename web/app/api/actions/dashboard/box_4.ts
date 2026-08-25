export interface GenderRes {
  Female: number;
  Male: number;
}

const modelUrl = process.env.BACKEND_URL;

const Cases_By_Location_Url = (
  url: string,
  location?: string,
  disease?: string,
) => {
  const params = new URLSearchParams();
  params.set("url", url);

  if (location) {
    params.set("location", location);
  }
  if (disease) {
    params.set("disease", disease);
  }

  return `${modelUrl}/api/cases-by-location?${params.toString()}`;
};

export const getCasesByLocation = async (
  url: string,
  location?: string,
  disease?: string,
): Promise<GenderRes> => {
  const res = await fetch(Cases_By_Location_Url(url, location, disease));
  if (!res.ok) {
    const errText = await res.text();

    throw new Error(`Failed to fetch gender cases: ${res.status} ${errText}`);
  }

  return await res.json();
};
