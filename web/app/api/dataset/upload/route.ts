import { NextResponse } from "next/server";
import { UploadFile } from "../../actions/upload-file/upload";
import { addUrl } from "../../actions/register-url/addUrl";

export async function POST(request: Request) {
  const formData = await request.formData();
  const doctorId = formData.get("doctorId");
  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "File is required" }, { status: 400 });
  }
  const result = await UploadFile(file);
  const uploadUrl = await addUrl({
    fileUrl: result.url,
    fileName: result.fileName,
    doctorId: doctorId as string,
  });
  return NextResponse.json(result);
}
