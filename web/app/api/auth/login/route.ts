import prisma from "@/lib/prisma";
import { signUserToken } from "@/lib/auth";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";

export const POST = async (req: NextRequest) => {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: "Email and password are required" },
        { status: 400 },
      );
    }

    const doctor = await prisma.doctors.findUnique({ where: { email } });
    if (!doctor) {
      return NextResponse.json(
        { message: "Doctor not found with this email" },
        { status: 404 },
      );
    }

    // Compare with bcrypt (and fallback to direct compare in case of existing unhashed test data)
    let isPasswordValid = await bcrypt.compare(password, doctor.password);
    if (!isPasswordValid && doctor.password === password) {
      isPasswordValid = true;
    }

    if (!isPasswordValid) {
      return NextResponse.json(
        { message: "Invalid credentials" },
        { status: 401 },
      );
    }

    const token = signUserToken({
      doctorId: doctor.doctorId,
      username: doctor.Name,
      email: doctor.email,
      phoneNumber: doctor.phoneNumber,
    });

    const response = NextResponse.json({
      message: "Login successful",
      user: {
        doctorId: doctor.doctorId,
        username: doctor.Name,
        email: doctor.email,
        phoneNumber: doctor.phoneNumber,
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
    console.error("Login error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
};
