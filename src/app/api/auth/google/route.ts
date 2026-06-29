import { NextResponse } from "next/server";
import {
  buildAuthUrl,
  googleConfigured,
  newState,
  OAUTH_STATE_COOKIE,
  redirectUri,
  requestOrigin,
} from "@/lib/oauth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/auth/google -> redirect to Google's consent screen. */
export async function GET(req: Request) {
  const origin = requestOrigin(req);
  if (!googleConfigured()) {
    // Don't 500 in a demo: bounce home with a hint to configure env.
    return NextResponse.redirect(`${origin}/?auth=unconfigured`);
  }

  const state = newState();
  const url = buildAuthUrl({
    clientId: process.env.GOOGLE_CLIENT_ID!,
    redirectUri: redirectUri(req),
    state,
  });

  const res = NextResponse.redirect(url);
  res.cookies.set(OAUTH_STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 600,
  });
  return res;
}
