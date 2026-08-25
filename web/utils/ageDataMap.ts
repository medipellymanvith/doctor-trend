export const ageDataMap = (data: Record<string, number>) => {
  const ageData = [];
  for (const key in data) {
    ageData.push({
      age: key,
      count: data[key],
    });
  }
  const maxVal = ageData.reduce((max, current) => {
    return Math.max(max, current.count);
  }, 0);
  const TotalCases = ageData.reduce((next, curr) => next + curr.count, 0);
  return { ageData, maxVal, TotalCases };
};
