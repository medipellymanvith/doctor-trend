export interface GenderRes {
  Female: number;
  Male: number;
}

const modelUrl = process.env.BACKEND_URL;

const Cases_By_Gender_Url = (url: string, disease?: string) => {
  const params = new URLSearchParams();
  params.set("url", url);
  if (disease) {
    params.set("disease", disease);
  }

  return `${modelUrl}/api/gender-data?${params.toString()}`;
};

export const getCasesByGender = async (
  url: string,
  disease?: string,
): Promise<GenderRes> => {
  const res = await fetch(Cases_By_Gender_Url(url, disease));
  if (!res.ok) {
    const errText = await res.text();

    throw new Error(`Failed to fetch gender cases: ${res.status} ${errText}`);
  }

  return await res.json();
};
