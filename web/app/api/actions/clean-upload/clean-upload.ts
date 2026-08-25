import prisma from "@/lib/prisma";
import { ReqToolsResponse } from "@/types/reqTools";

const modelUrl = process.env.BACKEND_URL;

export const cleanAndUpload = async (
  datasetId: string,
  reqTools: ReqToolsResponse,
  datasetUrl?: string,
) => {
  let fileUrl = datasetUrl;

  // Get original dataset URL from database if not provided
  if (!fileUrl && datasetId) {
    const dataset = await prisma.userDatasets.findUnique({
      where: {
        datasetId,
      },
      select: {
        fileUrl: true,
      },
    });

    fileUrl = dataset?.fileUrl;
  }

  if (!fileUrl) {
    throw new Error("File URL not found");
  }

  if (!modelUrl) {
    throw new Error("BACKEND_URL is missing in environment variables");
  }

  const baseUrl = modelUrl.replace(/\/api\/?$/, "").replace(/\/+$/, "");

  // Send dataset to Python backend
  const response = await fetch(`${baseUrl}/api/clean`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      url: fileUrl,
      req_tools: reqTools.req_tools,
      upload: true,
    }),
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(
      `Clean and upload failed: ${
        result?.detail || result?.error || "Unknown error"
      }`,
    );
  }

  const cleanedUrl = result.new_url;

  if (!cleanedUrl) {
    throw new Error("Backend did not return new_url");
  }

  await prisma.userDatasets.update({
    where: {
      datasetId,
    },
    data: {
      cleanedDs: cleanedUrl,
    },
  });

  return result;
};
