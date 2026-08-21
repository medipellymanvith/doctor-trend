import { cookies } from "next/headers";
import { verifyUserToken } from "@/lib/auth";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("USERTOKEN")?.value;

    if (!token) {
      return NextResponse.json({ user: null, authenticated: false });
    }

    const payload = verifyUserToken(token);
    if (!payload) {
      return NextResponse.json({ user: null, authenticated: false });
    }

    return NextResponse.json({ user: payload, authenticated: true });
  } catch (error) {
    return NextResponse.json({ user: null, authenticated: false });
  }
}
