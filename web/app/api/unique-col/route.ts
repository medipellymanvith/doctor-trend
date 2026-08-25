import { NextRequest, NextResponse } from "next/server";
import { get_cleaned_url } from "@/app/api/actions/getUrl/get_cleaned_url";
import { getLoggedInDoctorId } from "@/lib/auth";
import { LOCATIONS_LIST, DISEASES_LIST } from "@/data/mockData";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const datasetId = searchParams.get("datasetId");
  const colName = searchParams.get("colName");
  let url = searchParams.get("url");

  if (datasetId) {
    const doctorId = await getLoggedInDoctorId(req);
    if (doctorId) {
      const datasetRecord = await get_cleaned_url(doctorId, datasetId);
      if (datasetRecord?.cleanedDs) {
        url = datasetRecord.cleanedDs;
      } else if (datasetRecord?.fileUrl) {
        url = datasetRecord.fileUrl;
      }
    }
  }

  if (!url) {
    url =
      "https://res.cloudinary.com/dvd8yytqv/raw/upload/v1787482795/datasets/patients_dataset-1787294524007.csv";
  }

  const backendUrl = process.env.BACKEND_URL || "http://127.0.0.1:8000";

  try {
    const queryParams = new URLSearchParams();
    queryParams.set("url", url);
    if (colName) {
      queryParams.set("colName", colName);
    }

    const response = await fetch(
      `${backendUrl}/api/get-unique-values?${queryParams.toString()}`,
      { cache: "no-store" },
    );

    if (!response.ok) {
      throw new Error(
        `Failed to fetch unique values from model server: ${response.status}`,
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    console.error("Error fetching unique values:", error);
    // Fallback response with mock data so frontend always stays resilient
    if (colName) {
      if (colName.toLowerCase().includes("loc")) {
        return NextResponse.json(LOCATIONS_LIST);
      }
      if (colName.toLowerCase().includes("dis")) {
        return NextResponse.json(DISEASES_LIST);
      }
      return NextResponse.json([]);
    }

    return NextResponse.json({
      locations: LOCATIONS_LIST,
      diseases: DISEASES_LIST,
      years: ["2024", "2025", "2026"],
      months: [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ],
      ageGroups: ["Kid", "Youth", "Adult", "Senior"],
    });
  }
}
