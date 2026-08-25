import { NextRequest, NextResponse } from "next/server";
import { useModel } from "../actions/gemini/useModel";

const SYSTEM_INSTRUCTION = `
You are DiseaseTrack AI, an intelligent epidemiological assistant embedded directly inside the Cortex Disease Surveillance application.

CRITICAL INSTRUCTIONS:
1. You are analyzing the specific dataset currently uploaded and viewed in the application's Data Information tab.
2. Base your answers DIRECTLY on the provided dataset schema, column names, records, and statistics provided in the prompt.
3. NEVER make up or reference generic external state health programs or hallucinated variables that are not present in the user's loaded dataset.
4. When asked what data you have or questions about records/attributes, accurately describe the active dataset's columns, row count, and sample records.
5. Format your answers clearly using clean Markdown, bold headers, and concise bullet points.
`;

export async function POST(req: NextRequest) {
  try {
    const { question, datasetInfo, fiveRows } = await req.json();

    if (!question || typeof question !== "string") {
      return NextResponse.json(
        { success: false, error: "Question is required" },
        { status: 400 },
      );
    }

    let prompt = "";
    if (datasetInfo) {
      prompt = `CURRENT LOADED DATASET DETAILS (from Data Information tab):
- File Name: ${datasetInfo.fileName || "Uploaded Dataset"}
- Total Rows: ${datasetInfo.rowCount ?? "N/A"}
- Total Columns: ${datasetInfo.columnCount ?? (datasetInfo.headers?.length || "N/A")}
- Columns: ${JSON.stringify(datasetInfo.headers || [])}
- Cleaned Status: ${datasetInfo.isCleaned ? "Yes (Cleaned & Standardized)" : "Raw Dataset"}
- Sample Records (First rows):
${JSON.stringify(datasetInfo.sampleRows || datasetInfo.records || fiveRows || [], null, 2)}

USER QUESTION:
${question}

Answer the user's question directly and specifically based on the loaded dataset attributes, columns, and records shown above. Do NOT refer to unrelated external datasets.`;
    } else if (fiveRows) {
      prompt = `CURRENT LOADED DATASET SAMPLE:
${JSON.stringify(fiveRows, null, 2)}

USER QUESTION:
${question}

Answer the user's question directly and specifically based on the loaded dataset sample above.`;
    } else {
      prompt = question;
    }

    const result = await useModel(prompt, SYSTEM_INSTRUCTION);

    if (!result?.answer) {
      return NextResponse.json(
        {
          success: false,
          error: "Something went wrong generating the answer",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({
      success: true,
      answer: result.answer,
      modelUsed: result.modelUsed,
    });
  } catch (error: any) {
    console.error("Error in chat-model route:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Internal server error" },
      { status: 500 },
    );
  }
}
