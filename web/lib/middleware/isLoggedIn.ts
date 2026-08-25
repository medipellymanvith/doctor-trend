import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, UserTokenPayload } from "@/lib/auth";

export type AuthenticatedHandler = (
  req: NextRequest,
  context: { doctorId: string; user: UserTokenPayload; [key: string]: any },
) => Promise<Response> | Response;

/**
 * Route handler wrapper to require authentication and inject the logged-in doctor's information.
 *
 * @example
 * export const POST = isLoggedIn(async (req, { doctorId, user }) => {
 *   // doctorId is guaranteed to be present
 *   return NextResponse.json({ success: true, doctorId });
 * });
 */
export function isLoggedIn(handler: AuthenticatedHandler) {
  return async (req: NextRequest, context: any = {}) => {
    try {
      const user = await getSessionUser(req);

      if (!user || !user.doctorId) {
        return NextResponse.json(
          { error: "Unauthorized: Please log in to continue." },
          { status: 401 },
        );
      }

      return await handler(req, {
        ...context,
        doctorId: user.doctorId,
        user,
      });
    } catch (error) {
      console.error("Authentication middleware error:", error);
      return NextResponse.json(
        { error: "Internal server authentication error" },
        { status: 500 },
      );
    }
  };
}
