import jwt from "jsonwebtoken";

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
