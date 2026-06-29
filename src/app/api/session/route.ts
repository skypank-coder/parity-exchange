import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createGuest, currentUser, SESSION_COOKIE } from "@/lib/accounts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/session -> current session user (or null). */
export async function GET() {
  const user = await currentUser();
  return NextResponse.json({ user });
}

/** POST /api/session -> mint a funded guest account and set the session cookie. */
export async function POST() {
  const user = await createGuest();
  const jar = await cookies();
  jar.set(SESSION_COOKIE, user.id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return NextResponse.json({ user });
}

/** DELETE /api/session -> sign out (clear the cookie). */
export async function DELETE() {
  const jar = await cookies();
  jar.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
  return NextResponse.json({ ok: true });
}
