export const generate_tools_prompt = (
  fiveRowsText: string,
  nullValuesText: string,
) => {
  const MODEL_PROMPT = `You are a data-cleaning analyst.
Analyze the dataset preview (first 5 rows) and missing value counts below.
Generate the appropriate data cleaning operations needed for epidemiological disease tracking.

Dataset sample:
${fiveRowsText}

Missing values count per column:
${nullValuesText}

Rules:
1. Always remove identifiers like 'PatientId', 'PatientName' or other non-epidemiological metadata if present.
2. Normalize column names to standard names: 'Age', 'Gender', 'Disease', 'Year', 'Month', 'Location' (e.g. 'PatientAge' -> 'Age', 'PatientGender' -> 'Gender').
3. For missing values in retained columns:
   - Numeric columns like 'Age', 'Year', 'Month' -> use 'mean' or 'median'.
   - Categorical columns like 'Gender', 'Disease', 'Location' -> use 'mode'.
   - NEVER fill values for columns listed in 'remove_col'.
4. 'clean_outliers': provide ["Age", 0, 100] if Age column exists, or null.
5. 'add_age_group': provide ["Age"] if Age column exists, or null.
6. 'convert_month_to_num': provide ["Month"] if Month column exists (especially if month values are string text like 'Jan', 'January', 'januvary', '08', etc.), or null.
7. Use null for any tool that is not required.
8. Return ONLY valid raw JSON with no Markdown code fences, backticks, or explanation.

Expected JSON Structure:
{
  "req_tools": {
    "remove_col": ["PatientId", "PatientName"],
    "name_changer": [["PatientAge", "PatientGender"], ["Age", "Gender"]],
    "fill_val": [["Age", "Gender"], ["mean", "mode"]],
    "clean_outliers": ["Age", 0, 100],
    "add_age_group": ["Age"],
    "convert_month_to_num": ["Month"]
  }
}`;
  return MODEL_PROMPT;
};
