import prisma from "@/lib/prisma";
import { FileInputs } from "@/types/datasetsUpload";

export const addUrl = async (data: FileInputs) => {
  return await prisma.userDatasets.create({
    data,
  });
};
