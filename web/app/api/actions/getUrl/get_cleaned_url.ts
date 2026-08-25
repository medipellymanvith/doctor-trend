import prisma from "@/lib/prisma";

export const get_cleaned_url = (doctorId: string, datasetId: string) => {
  return prisma.userDatasets.findFirst({
    where: {
      doctorId,
      datasetId,
    },
  });
};
