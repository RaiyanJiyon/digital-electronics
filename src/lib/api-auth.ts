import { getServerSession, type Session } from "next-auth";
import { NextResponse } from "next/server";
import { authOptions } from "@/app/api/auth/options";

type AuthorizationResult =
  | { session: Session; response: null }
  | { session: null; response: NextResponse };

async function authorize(role?: "admin"): Promise<AuthorizationResult> {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    return {
      session: null,
      response: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }

  if (role && session.user.role !== role) {
    return {
      session: null,
      response: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  return { session, response: null };
}

export function requireApiUser() {
  return authorize();
}

export function requireApiAdmin() {
  return authorize("admin");
}
