import { NextResponse } from "next/server";
import { UploadFile } from "../../actions/upload-file/upload";
import { addUrl } from "../../actions/register-url/addUrl";
import { isLoggedIn } from "@/lib/middleware/isLoggedIn";

const TEST_PROMPT = `
You are a data-cleaning analyst.
You will receive the first rows of a dataset and the missing-value count for each column.
Return ONLY valid JSON.
Do not use Markdown.
Use null if not required
Do not add explanations.
required columns are only same names as age,gender,disease,year,month,location
Do not invent column names.
Include only operations that are needed.
dataset:	
PatientId	PatientName	PatientAge	PatientGender	Disease	Year	Month	Location
0	PID0097	Barbara Taylor	50.0	Female	Dengue	2024.0	5.0	Hyderabad
1	PID0023	Kavya Anderson	46.0	Male	Chikungunya	2023.0	11.0	Mumbai
2	PID0114	NaN	89.0	Male	Cancer	2024.0	11.0	Bangalore
3	PID0139	Myra Johnson	59.0	Male	Heart Disease	2023.0	10.0	Hyderabad
4	PID0254	David Mehta	63.0	Male	Migraine	2024.0	3.0	Mumbai
nullValues:
PatientId	0
PatientName	7
PatientAge	10
PatientGender	7
Disease	7
Year	5
Month	7
Location	5
Use exactly this structure:
{
  "req_tools": {
    "remove_col": ["columnName"],
    "name_changer": [["oldColumn"], ["newColumn"]],
    "fill_val": [["columnName"], ["mean"]],
    "clean_outliers": ["columnName", 0, 100]
  }
}
Rules:
- remove_col: list columns to remove.
- name_changer: first list contains old names; second list contains matching new names.
- fill_val: first list contains column names; second list contains matching methods: mean, median, or mode.
- clean_outliers: column name, minimum numeric value, maximum numeric value.
- Omit an operation if it is not needed.
`;

export const POST = isLoggedIn(async (request, { doctorId }) => {
  const formData = await request.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File is required" }, { status: 400 });
  }

  const result = await UploadFile(file);
  const dbRecord = await addUrl({
    fileUrl: result.url,
    fileName: result.fileName,
    doctorId: doctorId,
  });

  return NextResponse.json({
    ...result,
    datasetId: dbRecord.datasetId,
  });
});
