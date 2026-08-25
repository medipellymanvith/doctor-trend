interface TrendData {
  month: string;
  cases: number;
  percentage: number;
}
export const trendAnalysis = (refined_data: TrendData[]) => {
  if (!refined_data || refined_data.length < 2) {
    return {
      direction: "stable",
      percentage: 0,
      firstYear: null,
      lastYear: null,
    };
  }

  const first = refined_data[0];
  const last = refined_data[refined_data.length - 1];

  const difference = last.cases - first.cases;

  const percentageChange =
    first.cases === 0
      ? 0
      : Math.round(Math.abs((difference / first.cases) * 100));

  return {
    direction:
      difference > 0 ? "growing" : difference < 0 ? "decreasing" : "stable",

    percentage: percentageChange,

    firstYear: first.month,
    lastYear: last.month,
  };
};
