import { NextRequest, NextResponse } from "next/server";
import { getMonthlyDisease } from "../actions/dashboard/box_1";
import { getCasesByDisease } from "../actions/dashboard/box_2";
import { getCasesByGender } from "../actions/dashboard/box_3";
import { getCasesByLocation } from "../actions/dashboard/box_4";
import { getCasesByAgeGroup } from "../actions/dashboard/box_5";
import { getHeatmapData } from "../actions/dashboard/box_6";
import { get_cleaned_url } from "../actions/getUrl/get_cleaned_url";
import { getLoggedInDoctorId } from "@/lib/auth";

export const GET = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url);

  const datasetId = searchParams.get("datasetId");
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

  const box = searchParams.get("box");
  const box1_time_range =
    (searchParams.get("box1_time_range") as "Month" | "Year") || "Month";
  const box1_disease = searchParams.get("box1_disease") || undefined;
  const box2_time_range =
    (searchParams.get("box2_time_range") as "Month" | "Year") || "Month";
  const box2_specific_range =
    searchParams.get("box2_specific_range") || undefined;
  const box3_disease = searchParams.get("box3_disease") || undefined;
  const box4_disease = searchParams.get("box4_disease") || undefined;
  const box4_location = searchParams.get("box4_location") || undefined;
  const box5_location = searchParams.get("box5_location") || undefined;
  const box5_disease = searchParams.get("box5_disease") || undefined;
  const box6_disease = searchParams.get("box6_disease") || undefined;
  try {
    if (!box) {
      const [
        trendOverTime,
        casesByDisease,
        casesByGender,
        casesByLocation,
        casesByAgeGroup,
        heatmapData,
      ] = await Promise.all([
        getMonthlyDisease(url, box1_time_range, box1_disease),
        getCasesByDisease(url, box2_time_range, box2_specific_range),
        getCasesByGender(url, box3_disease),
        getCasesByLocation(url, box4_location, box4_disease),
        getCasesByAgeGroup(url, box5_disease),
        getHeatmapData(url),
      ]);
      return NextResponse.json({
        trendOverTime,
        casesByDisease,
        casesByGender,
        casesByLocation,
        casesByAgeGroup,
        heatmapData,
      });
    }

    if (box === "1") {
      const trendOverTime = await getMonthlyDisease(
        url,
        box1_time_range,
        box1_disease,
      );

      return NextResponse.json({
        trendOverTime,
      });
    }
    if (box === "2") {
      const casesByDisease = await getCasesByDisease(
        url,
        box2_time_range,
        box2_specific_range,
      );

      return NextResponse.json({
        casesByDisease,
      });
    }

    if (box === "3") {
      const casesByGender = await getCasesByGender(url, box3_disease);
      console.log(casesByGender);
      return NextResponse.json({
        casesByGender,
      });
    }

    if (box === "4") {
      const casesByLocation = await getCasesByLocation(
        url,
        box4_location,
        box4_disease,
      );

      return NextResponse.json({
        casesByLocation,
      });
    }

    if (box === "5") {
      const casesByAgeGroup = await getCasesByAgeGroup(
        url,
        box5_disease,
        box5_location,
      );
      return NextResponse.json({
        casesByAgeGroup,
      });
    }

    if (box === "6") {
      const heatmapData = await getHeatmapData(url, box6_disease);
      return NextResponse.json({ heatmapData });
    }

    return NextResponse.json({ error: "Invalid box" }, { status: 400 });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 },
    );
  }
};
