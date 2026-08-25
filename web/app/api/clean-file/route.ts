import { NextRequest, NextResponse } from "next/server";
import { cleanAndUpload } from "../actions/clean-upload/clean-upload";
import { isLoggedIn } from "@/lib/middleware/isLoggedIn";
import { ReqToolsResponse } from "@/types/reqTools";
import { useModel } from "../actions/gemini/useModel";
import { generate_tools_prompt } from "@/utils/toolsPrompt";

export const POST = isLoggedIn(async (req: NextRequest, { doctorId }) => {
  try {
    const { datasetId, fileUrl, FiveRows, nullValues } = await req.json();

    if (!datasetId && !fileUrl) {
      return NextResponse.json(
        { success: false, error: "datasetId or fileUrl is required" },
        { status: 400 },
      );
    }

    const fiveRowsText =
      typeof FiveRows === "string"
        ? FiveRows
        : JSON.stringify(FiveRows ?? [], null, 2);

    const nullValuesText =
      typeof nullValues === "string"
        ? nullValues
        : JSON.stringify(nullValues ?? {}, null, 2);

    const MODEL_PROMPT = generate_tools_prompt(fiveRowsText, nullValuesText);
    const modelResult = await useModel(MODEL_PROMPT);

    let parsedReqTools: ReqToolsResponse;

    if (modelResult?.answer) {
      try {
        const cleanJson = modelResult.answer
          .replace(/```json/gi, "")
          .replace(/```/g, "")
          .trim();
        parsedReqTools = JSON.parse(cleanJson);
      } catch (parseError) {
        console.warn(
          "Failed to parse LLM response, falling back to rule engine:",
          parseError,
        );
        parsedReqTools = generateFallbackCleaningConfig(FiveRows, nullValues);
      }
    } else {
      console.warn(
        "Gemini API busy (503/offline), using automated rule engine fallback.",
      );
      parsedReqTools = generateFallbackCleaningConfig(FiveRows, nullValues);
    }

    const cleanResult = await cleanAndUpload(
      datasetId,
      parsedReqTools,
      fileUrl,
    );

    return NextResponse.json({
      success: true,
      reqTools: parsedReqTools,
      modelUsed: modelResult?.modelUsed || "Auto-Rule Engine (Fallback)",
      result: cleanResult,
    });
  } catch (error: any) {
    console.error("Error in clean-file route:", error);
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Internal server error during data cleaning",
      },
      { status: 500 },
    );
  }
});

function generateFallbackCleaningConfig(
  fiveRows: any,
  nullValues: Record<string, number>,
): ReqToolsResponse {
  let columns: string[] = [];
  if (Array.isArray(fiveRows) && fiveRows.length > 0) {
    columns = Object.keys(fiveRows[0]);
  } else if (nullValues && typeof nullValues === "object") {
    columns = Object.keys(nullValues);
  }

  const remove_col: string[] = [];
  const oldNames: string[] = [];
  const newNames: string[] = [];

  columns.forEach((col) => {
    const lower = col.toLowerCase().replace(/[^a-z0-9]/g, "");
    if (
      lower.includes("patientid") ||
      lower.includes("patientname") ||
      lower === "pid" ||
      lower === "id" ||
      lower === "name"
    ) {
      remove_col.push(col);
    } else if (lower.includes("patientage") || lower === "age") {
      if (col !== "Age") {
        oldNames.push(col);
        newNames.push("Age");
      }
    } else if (
      lower.includes("patientgender") ||
      lower === "gender" ||
      lower === "sex"
    ) {
      if (col !== "Gender") {
        oldNames.push(col);
        newNames.push("Gender");
      }
    } else if (lower.includes("disease") || lower.includes("condition")) {
      if (col !== "Disease") {
        oldNames.push(col);
        newNames.push("Disease");
      }
    } else if (
      lower.includes("location") ||
      lower.includes("city") ||
      lower.includes("district")
    ) {
      if (col !== "Location") {
        oldNames.push(col);
        newNames.push("Location");
      }
    } else if (lower.includes("year")) {
      if (col !== "Year") {
        oldNames.push(col);
        newNames.push("Year");
      }
    } else if (lower.includes("month")) {
      if (col !== "Month") {
        oldNames.push(col);
        newNames.push("Month");
      }
    }
  });

  const fillCols: string[] = [];
  const fillMethods: string[] = [];

  const finalColumns = columns
    .filter((c) => !remove_col.includes(c))
    .map((c) => {
      const idx = oldNames.indexOf(c);
      return idx !== -1 ? newNames[idx] : c;
    });

  finalColumns.forEach((col) => {
    const origCol = oldNames.includes(col)
      ? columns[newNames.indexOf(col)]
      : col;
    const nullCount = nullValues?.[origCol] ?? nullValues?.[col] ?? 0;
    if (nullCount > 0) {
      fillCols.push(col);
      if (["Age", "Year", "Month"].includes(col)) {
        fillMethods.push("mean");
      } else {
        fillMethods.push("mode");
      }
    }
  });

  const name_changer =
    oldNames.length > 0 ? ([oldNames, newNames] as [string[], string[]]) : null;
  const fill_val =
    fillCols.length > 0
      ? ([fillCols, fillMethods] as [string[], string[]])
      : null;
  const clean_outliers: [string, number, number] | null = finalColumns.includes(
    "Age",
  )
    ? ["Age", 0, 100]
    : null;
  const add_age_group: [string] | null = finalColumns.includes("Age")
    ? ["Age"]
    : null;
  const convert_month_to_num: [string] | null = finalColumns.includes("Month")
    ? ["Month"]
    : null;

  return {
    req_tools: {
      remove_col: remove_col.length > 0 ? remove_col : null,
      name_changer,
      fill_val,
      clean_outliers,
      add_age_group,
      convert_month_to_num,
    },
  };
}
