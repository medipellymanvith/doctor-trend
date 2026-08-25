export const monthsToNum = {
  "1": "Jan",
  "2": "Feb",
  "3": "Mar",
  "4": "Apr",
  "5": "May",
  "6": "Jun",
  "7": "Jul",
  "8": "Aug",
  "9": "Sep",
  "10": "Oct",
  "11": "Nov",
  "12": "Dec",
};

export const monthsMap = (
  data?: Record<string, number> | null,
  isMonths: boolean = true,
  percentage: boolean = false,
) => {
  if (!data) return [];

  const ChartsData = [];

  for (const key in data) {
    const label = isMonths ? monthsToNum[key as keyof typeof monthsToNum] : key;

    const cases = data[key];

    ChartsData.push({
      month: label,
      cases,
      percentage: 0,
    });
  }

  if (percentage) {
    const maxValue = Math.max(...Object.values(data));

    ChartsData.forEach((item) => {
      item.percentage = Math.round((item.cases / maxValue) * 100);
    });
  }

  return ChartsData;
};
export const getSeverity = (percentage: number) => {
  if (percentage >= 80) return { label: "Serious", color: "text-[#DC2626]" };
  if (percentage >= 60) return { label: "High", color: "text-[#F97316]" };
  if (percentage >= 40) return { label: "Moderate", color: "text-[#F59E0B]" };
  return { label: "Low", color: "text-[#16A34A]" };
};
