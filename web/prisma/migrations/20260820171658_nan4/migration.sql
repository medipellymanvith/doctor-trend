-- CreateTable
CREATE TABLE "PatientsData" (
    "patientId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "age" INTEGER NOT NULL,
    "gender" TEXT NOT NULL,
    "disease" TEXT NOT NULL,
    "severity" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "month" INTEGER NOT NULL,
    "location" TEXT NOT NULL,
    "doctorId" TEXT NOT NULL,

    CONSTRAINT "PatientsData_pkey" PRIMARY KEY ("patientId")
);

-- AddForeignKey
ALTER TABLE "PatientsData" ADD CONSTRAINT "PatientsData_doctorId_fkey" FOREIGN KEY ("doctorId") REFERENCES "Doctors"("doctorId") ON DELETE RESTRICT ON UPDATE CASCADE;
