"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useSession } from "./use-session";
import { usd } from "./format";

const NAV = [
  { label: "Markets", href: "/markets" },
  { label: "Portfolio", href: "/portfolio" },
];

export function AppHeader() {
  const path = usePathname();
  const { user, loading, busy, enterGuest, signOut } = useSession();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <div className="flex items-center gap-7">
          <Link href="/" className="font-mono text-sm font-semibold tracking-[0.18em] text-text-hi">
            PARITY
          </Link>
          <nav className="flex items-center gap-5 text-sm">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                className={cn(
                  "transition-colors hover:text-text-hi",
                  path.startsWith(n.href) ? "text-text-hi" : "text-text-lo",
                )}
              >
                {n.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {loading ? (
            <span className="num text-xs text-text-lo">…</span>
          ) : user ? (
            <>
              <div className="text-right leading-tight">
                <p className="num text-sm text-signal">{usd(user.balance)}</p>
                <p className="num text-[10px] text-text-lo">
                  {user.handle}
                  {user.is_guest ? " · guest" : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={signOut}
                disabled={busy}
                className="rounded-md border border-line px-3 py-1.5 text-xs text-text-lo transition-colors hover:border-text-lo hover:text-text-hi disabled:opacity-50"
              >
                Sign out
              </button>
            </>
          ) : (
            <>
              <a
                href="/api/auth/google"
                className="hidden rounded-md bg-white px-3 py-1.5 text-xs font-medium text-[#1f1f1f] hover:bg-[#f5f6f7] sm:inline-block"
              >
                Continue with Google
              </a>
              <button
                type="button"
                onClick={enterGuest}
                disabled={busy}
                className="rounded-md bg-signal px-3 py-1.5 text-xs font-medium text-ink transition-opacity hover:opacity-90 disabled:opacity-50"
              >
                {busy ? "Entering…" : "Enter as guest"}
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
