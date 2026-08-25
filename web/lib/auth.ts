import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";

const JWT_SECRET = process.env.COOKIE_SECRET || "SECRET_TOKEN";

export interface UserTokenPayload {
  doctorId?: string;
  username: string;
  email: string;
  phoneNumber: string;
}

export function signUserToken(payload: UserTokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: "7d",
  });
}

export function verifyUserToken(token: string): UserTokenPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as UserTokenPayload;
  } catch {
    return null;
  }
}

/**
 * Server-side helper to get the authenticated user's token payload from cookies or request.
 */
export async function getSessionUser(
  req?: NextRequest | Request,
): Promise<UserTokenPayload | null> {
  try {
    let token: string | undefined;

    if (req && "cookies" in req && typeof (req as NextRequest).cookies.get === "function") {
      token = (req as NextRequest).cookies.get("USERTOKEN")?.value;
    } else {
      const cookieStore = await cookies();
      token = cookieStore.get("USERTOKEN")?.value;
    }

    if (!token) return null;
    return verifyUserToken(token);
  } catch (error) {
    return null;
  }
}

/**
 * Server-side helper to get the logged-in doctorId directly.
 */
export async function getLoggedInDoctorId(
  req?: NextRequest | Request,
): Promise<string | null> {
  const user = await getSessionUser(req);
  return user?.doctorId || null;
}
