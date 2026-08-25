import { GenderRes } from "@/app/api/actions/dashboard/box_3";

export interface GenderData {
  gender: "Male" | "Female";
  count: number;
  percentage: number;
  color: string;
}

export const useGenderMap = (data: GenderRes | undefined) => {
  if (!data) {
    return null;
  }
  const total = data.Male + data.Female;
  return [
    {
      gender: "Male",
      count: data.Male,
      percentage: total ? Number(((data.Male / total) * 100).toFixed(1)) : 0,
      color: "#2563EB",
    },
    {
      gender: "Female",
      count: data.Female,
      percentage: total ? Number(((data.Female / total) * 100).toFixed(1)) : 0,
      color: "#EC4899",
    },
  ];
};
