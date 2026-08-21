import cloudinary from "@/lib/cloudinary";

export async function UploadFile(file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());

  const safeFileName = file.name
    .replace(/\.csv$/i, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_");

  const result = await new Promise<any>((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        folder: "datasets",
        public_id: `${safeFileName}-${Date.now()}.csv`,
        overwrite: false,
      },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      },
    );

    uploadStream.end(buffer);
  });

  return {
    url: result.secure_url,
    fileName: safeFileName,
    publicId: result.public_id,
  };
}
