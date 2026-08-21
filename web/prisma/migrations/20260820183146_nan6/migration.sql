-- CreateTable
CREATE TABLE "userDatasets" (
    "datasetId" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "time" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "doctorId" TEXT NOT NULL,

    CONSTRAINT "userDatasets_pkey" PRIMARY KEY ("datasetId")
);

-- AddForeignKey
ALTER TABLE "userDatasets" ADD CONSTRAINT "userDatasets_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "Doctors"("doctorId") ON DELETE RESTRICT ON UPDATE CASCADE;
