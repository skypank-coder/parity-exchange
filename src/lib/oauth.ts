// Google OAuth 2.0 — minimal, dependency-free (just fetch).
// No client library: we hit Google's endpoints directly and mint our own
// session cookie. A returning Google account always maps to the same Parity
// user via a deterministic UUIDv5 of the Google `sub` (no lookup table, no
// schema change needed).
import { createHash, randomBytes } from "node:crypto";

export const GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
export const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
export const GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v2/userinfo";

export const OAUTH_STATE_COOKIE = "g_oauth_state";

export function googleConfigured(): boolean {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

/** Origin of the current request, honoring Vercel's proxy headers. */
export function requestOrigin(req: Request): string {
  const h = req.headers;
  const proto = h.get("x-forwarded-proto") ?? "https";
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (host) return `${proto}://${host}`;
  return new URL(req.url).origin;
}

/** The redirect URI must match exactly in both the auth request and exchange. */
export function redirectUri(req: Request): string {
  return process.env.GOOGLE_REDIRECT_URI ?? `${requestOrigin(req)}/api/auth/google/callback`;
}

export function newState(): string {
  return randomBytes(16).toString("hex");
}

/** Deterministic UUIDv5-style id so one Google account == one Parity user. */
export function deterministicUuid(input: string): string {
  const bytes = createHash("sha1").update(`parity:google:${input}`).digest().subarray(0, 16);
  const b = Buffer.from(bytes);
  b[6] = (b[6] & 0x0f) | 0x50; // version 5
  b[8] = (b[8] & 0x3f) | 0x80; // RFC-4122 variant
  const h = b.toString("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

export function buildAuthUrl(params: {
  clientId: string;
  redirectUri: string;
  state: string;
}): string {
  const q = new URLSearchParams({
    client_id: params.clientId,
    redirect_uri: params.redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state: params.state,
    access_type: "online",
    prompt: "select_account",
  });
  return `${GOOGLE_AUTH_URL}?${q.toString()}`;
}

export interface GoogleProfile {
  sub: string;
  name: string;
  email?: string;
}

/** Exchange an auth code for a profile (token exchange + userinfo). */
export async function exchangeCodeForProfile(
  code: string,
  redirect: string,
): Promise<GoogleProfile> {
  const tokenRes = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirect,
      grant_type: "authorization_code",
    }),
  });
  if (!tokenRes.ok) throw new Error(`token exchange failed: ${tokenRes.status}`);
  const token = (await tokenRes.json()) as { access_token?: string };
  if (!token.access_token) throw new Error("no access_token in token response");

  const infoRes = await fetch(GOOGLE_USERINFO_URL, {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
  if (!infoRes.ok) throw new Error(`userinfo failed: ${infoRes.status}`);
  const info = (await infoRes.json()) as { id: string; name?: string; email?: string };

  return { sub: info.id, name: info.name ?? info.email ?? "Trader", email: info.email };
}
