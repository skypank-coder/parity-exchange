import { NextResponse } from "next/server";
import { createOrGetGoogleUser, SESSION_COOKIE } from "@/lib/accounts";
import {
  deterministicUuid,
  exchangeCodeForProfile,
  OAUTH_STATE_COOKIE,
  redirectUri,
  requestOrigin,
} from "@/lib/oauth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Where to land after a successful sign-in. (The /markets app page is the
// intended entry; build it out and this just works.)
const POST_LOGIN = "/markets";

/** GET /api/auth/google/callback -> verify state, exchange code, set session. */
export async function GET(req: Request) {
  const origin = requestOrigin(req);
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const stateCookie = req.headers.get("cookie")?.match(/g_oauth_state=([^;]+)/)?.[1];

  if (!code || !state || !stateCookie || state !== stateCookie) {
    return NextResponse.redirect(`${origin}/?auth=failed`);
  }

  try {
    const profile = await exchangeCodeForProfile(code, redirectUri(req));
    const user = await createOrGetGoogleUser({
      id: deterministicUuid(profile.sub),
      handle: profile.name,
    });

    const res = NextResponse.redirect(`${origin}${POST_LOGIN}`);
    res.cookies.set(SESSION_COOKIE, user.id, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    // One-time state cookie, clear it.
    res.cookies.set(OAUTH_STATE_COOKIE, "", { path: "/", maxAge: 0 });
    return res;
  } catch {
    return NextResponse.redirect(`${origin}/?auth=failed`);
  }
}
