// NOTE: Next.js 16 uses "proxy.ts" as the middleware entrypoint.
// Do not add a separate middleware.ts, or builds will fail.

import { getSessionCookie } from "better-auth/cookies";
import { NextRequest, NextResponse } from "next/server";

import { checkRateLimit, rateLimitHeaders } from "@/lib/rate-limit";
import { resolveTenant } from "@/lib/tenant";

const PUBLIC_PATHS = [
  // Auth
  "/login",
  "/register",
  "/invite",

  // API
  "/api/auth",
  "/api/login",
  "/api/tickets",
  "/api/webhooks",
  "/api/billing/callback", // Pesapal payment redirect (arrives without session)
  "/api/cron",             // Scheduled jobs triggered by Vercel cron

  // Public forms & pages
  "/repair-request",
  "/repair",
  "/address",
  "/app",
  "/company",
  "/profile",
  "/terms",
  "/privacy",
  "/status",
  "/complaint",
  "/onboarding",           // New-user org setup flow
  "/feedback",             // Public feedback widget

  // Public metadata assets
  "/opengraph-image",
  "/twitter-image",
  "/apple-icon",
  "/icon.svg",
  "/eagle-info-logo.png",
  "/logo-dark.png",
  "/logo-light.png",
  "/app-logo.png",
];

/** Extract the best available client IP from request headers. */
function clientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const ip = clientIp(req);
  const host = req.headers.get("host");
  const tenant = await resolveTenant(host);

  /** Attach tenant headers to the response if a tenant was resolved. */
  const withOrgHeaders = (res: NextResponse): NextResponse => {
    if (tenant) {
      res.headers.set("x-org-id", tenant.id);
      res.headers.set("x-org-name", tenant.name);
      res.headers.set("x-org-slug", tenant.slug);
      res.headers.set("x-org-plan", tenant.plan);
      if (tenant.primaryColor) res.headers.set("x-org-primary-color", tenant.primaryColor);
      if (tenant.logoUrl) res.headers.set("x-org-logo-url", tenant.logoUrl);
    }
    return res;
  };

  if (pathname === "/api/admin/db-fix/route.ts") {
    return withOrgHeaders(NextResponse.redirect(new URL("/api/admin/db-fix", req.url)));
  }

  // ── Rate limiting ───────────────────────────────────────────────────────────

  // Webhook endpoints: allow bursts but cap runaway callers (200 / min per IP).
  if (pathname.startsWith("/api/webhooks")) {
    const { allowed, retryAfterMs } = checkRateLimit(`webhook:${ip}`, {
      limit: 200,
      windowMs: 60 * 1000,
    });
    if (!allowed) {
      return withOrgHeaders(
        NextResponse.json(
          { error: "Rate limit exceeded." },
          { status: 429, headers: rateLimitHeaders(retryAfterMs) },
        )
      );
    }
  }

  // Public intake form: 5 submissions per hour per IP.
  if (pathname.startsWith("/repair-request")) {
    const { allowed, retryAfterMs } = checkRateLimit(`form:${ip}`, {
      limit: 5,
      windowMs: 60 * 60 * 1000,
    });
    if (!allowed) {
      return withOrgHeaders(
        NextResponse.json(
          { error: "Too many submissions. Please try again later." },
          { status: 429, headers: rateLimitHeaders(retryAfterMs) },
        )
      );
    }
  }

  // General API: 100 req / min per IP (catches scrapers and runaway clients).
  if (
    pathname.startsWith("/api/") &&
    !pathname.startsWith("/api/auth") &&
    !pathname.startsWith("/api/webhooks")
  ) {
    const { allowed, retryAfterMs } = checkRateLimit(`api:${ip}`, {
      limit: 100,
      windowMs: 60 * 1000,
    });
    if (!allowed) {
      return withOrgHeaders(
        NextResponse.json(
          { error: "Too many requests." },
          { status: 429, headers: rateLimitHeaders(retryAfterMs) },
        )
      );
    }
  }

  // ── Auth gate ───────────────────────────────────────────────────────────────

  if (pathname === "/") {
    return withOrgHeaders(NextResponse.next());
  }

  const session = getSessionCookie(req);

  // Root landing page and all explicitly public paths are always accessible.
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return withOrgHeaders(NextResponse.next());
  }

  if (!session) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("callbackURL", pathname);
    return withOrgHeaders(NextResponse.redirect(loginUrl));
  }

  // Authenticated users without an org land on /onboarding.
  return withOrgHeaders(NextResponse.next());
}

export const config = {
  matcher: ["/((?!_next|favicon.ico|uploads).*)"],
};
