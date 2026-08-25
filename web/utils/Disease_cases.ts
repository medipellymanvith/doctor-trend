export const Disease_case_map = (data: Record<string, number>) => {
  const refined_data = [];
  for (const key in data) {
    refined_data.push({
      Disease: key,
      cases: data[key],
    });
  }
  const maxCases = Math.max(...refined_data.map((item) => item.cases));

  const highestDiseases = refined_data.filter(
    (item) => item.cases === maxCases,
  );

  return {
    refined_data,
    highestDisease: highestDiseases,
    highestCases: maxCases,
  };
};
