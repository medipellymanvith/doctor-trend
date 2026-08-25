const getRiskLevel = (cases: number, highestCase: number) => {
  if (cases >= highestCase * 0.7) {
    return "High";
  }

  if (cases >= highestCase * 0.4) {
    return "Medium";
  }

  return "Low";
};

export const locationMap = (data: Record<string, number>) => {
  if (!data || Object.keys(data).length === 0) {
    return [];
  }

  const highestCase = Math.max(...Object.values(data));

  const locationData = Object.entries(data).map(([name, cases]) => ({
    name,
    cases,
    riskLevel: getRiskLevel(cases, highestCase),
  }));

  return locationData.sort((a, b) => b.cases - a.cases);
};
