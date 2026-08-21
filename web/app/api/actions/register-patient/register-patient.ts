"use server";

import prisma from "@/lib/prisma";
import { PatientData } from "@/types/patient";

export const registerPatient = async (data: PatientData) => {
  try {
    const patient = await prisma.patientsData.create({
      data: {
        name: data.name,
        age: Number(data.age),
        gender: data.gender,
        disease: data.disease,
        severity: data.severity,
        year: Number(data.year),
        month: data.month,
        location: data.location,
        doctorId: data.doctorId,
      },
    });

    return { status: true, name: patient.name };
  } catch (error) {
    console.error("Could not register patient:", error);
    return { status: false, error: "Failed to register patient" };
  }
};
