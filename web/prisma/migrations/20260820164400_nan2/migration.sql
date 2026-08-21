/*
  Warnings:

  - You are about to drop the `Doctor` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "Doctor";

-- CreateTable
CREATE TABLE "Doctors" (
    "doctorId" TEXT NOT NULL,
    "Name" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "datasetUrl" TEXT NOT NULL,
    "email" TEXT NOT NULL,

    CONSTRAINT "Doctors_pkey" PRIMARY KEY ("doctorId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Doctors_email_key" ON "Doctors"("email");
