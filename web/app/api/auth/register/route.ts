import prisma from "@/lib/prisma";
import { signUserToken } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";

export const POST = async (req: NextRequest) => {
  try {
    const { Name, phoneNumber, password, email } = await req.json();

    if (!Name || !phoneNumber || !password || !email) {
      return NextResponse.json(
        { message: "All fields are required" },
        { status: 400 },
      );
    }

    const existingDoctor = await prisma.doctors.findUnique({
      where: { email },
    });
    if (existingDoctor) {
      return NextResponse.json(
        { message: "A doctor is already registered with this email" },
        { status: 409 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newDoctor = await prisma.doctors.create({
      data: {
        Name,
        phoneNumber,
        password: hashedPassword,
        email,
      },
    });

    const token = signUserToken({
      doctorId: newDoctor.doctorId,
      username: newDoctor.Name,
      email: newDoctor.email,
      phoneNumber: newDoctor.phoneNumber,
    });

    const response = NextResponse.json({
      message: "Doctor registered successfully",
      user: {
        doctorId: newDoctor.doctorId,
        username: newDoctor.Name,
        email: newDoctor.email,
        phoneNumber: newDoctor.phoneNumber,
      },
    });

    response.cookies.set("USERTOKEN", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 days
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json(
      { message: "Internal server error during registration" },
      { status: 500 },
    );
  }
};
