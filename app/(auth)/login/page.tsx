import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

import { LoginForm } from "@/app/(auth)/login/login-form";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { resolveTenant } from "@/lib/tenant";
import { getTenantTheme } from "@/lib/tenant-theme";
import { getPageOverride } from "@/lib/page-overrides";
import { PageRenderer } from "@/components/pages/PageRenderer";

export default async function LoginPage() {
  const session = await getSession();
  const validUser = session?.user
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { id: true, isActive: true },
      })
    : null;

  if (validUser?.isActive) {
    redirect("/dashboard");
  }

  // Resolve tenant from host
  const headersList = await headers();
  const host = headersList.get("host");
  const org = host ? await resolveTenant(host) : null;
  const orgSlug = org?.slug ?? "duuka";
  const orgName = org?.name ?? "Service Portal";

  // Check for override
  const override = org ? await getPageOverride(org.id, "login") : null;

  // Theme fallback (for non‑accent colors)
  const theme = getTenantTheme(orgSlug);
  const accent = org?.primaryColor ?? theme.accentColor;
  const isDuukaPlatform = orgSlug === "duuka";

  if (override) {
    const content = override.content as Record<string, unknown> | undefined;
    const title = (content?.title as string) ?? "Staff Login";
    const subtitle = (content?.subtitle as string) ?? "Access your service desk and operations modules.";
    return (
      <PageRenderer orgName={orgName} override={override}>
        <div className="rounded-2xl border p-6" style={{ borderColor: "var(--line)", backgroundColor: "var(--panel)" }}>
          <h2 className="text-xl font-semibold text-[var(--ink)]">{title}</h2>
          <p className="mt-1.5 text-sm text-[var(--ink-muted)]">{subtitle}</p>
          <div className="mt-6">
            <LoginForm accentColor={accent} />
          </div>
        </div>
      </PageRenderer>
    );
  }

  // Default login page
  return (
    <main className="min-h-dvh" style={{ backgroundColor: isDuukaPlatform ? "#030712" : theme.bgColor }}>
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div
          className="absolute left-1/2 top-0 h-[500px] w-[700px] -translate-x-1/2 rounded-full blur-[120px]"
          style={{ backgroundColor: isDuukaPlatform ? "rgba(79,142,247,0.08)" : theme.glowColor }}
        />
      </div>

      <div className="flex min-h-dvh items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">

          {/* Logo */}
          <div className="mb-8 flex justify-center">
            <div className="flex items-center gap-3">
              <span
                className="flex h-11 w-11 items-center justify-center rounded-2xl font-black text-base"
                style={{ backgroundColor: isDuukaPlatform ? "#4F8EF7" : theme.logoBoxBg, color: isDuukaPlatform ? "#ffffff" : theme.logoBoxText }}
              >
                {orgName.charAt(0).toUpperCase()}
              </span>
              <span>
                <span className="block text-sm font-bold" style={{ color: isDuukaPlatform ? "#ffffff" : theme.textPrimary }}>{orgName}</span>
                <span className="block text-[12px]" style={{ color: isDuukaPlatform ? "rgba(255,255,255,0.4)" : theme.textMuted }}>
                  {isDuukaPlatform ? "Platform Admin" : "Staff Portal"}
                </span>
              </span>
            </div>
          </div>

          <div className="rounded-2xl border p-6" style={{ borderColor: isDuukaPlatform ? "rgba(79,142,247,0.2)" : theme.formBorder, backgroundColor: isDuukaPlatform ? "rgba(79,142,247,0.03)" : theme.formBg }}>
            <h2 className="text-xl font-semibold" style={{ color: isDuukaPlatform ? "#ffffff" : theme.textPrimary }}>
              {isDuukaPlatform ? "Sign in to your platform" : "Staff Login"}
            </h2>
            <p className="mt-1.5 text-sm" style={{ color: isDuukaPlatform ? "rgba(255,255,255,0.5)" : theme.textMuted }}>
              {isDuukaPlatform
                ? "Manage your tenants, subscription, and platform settings."
                : "Access your service desk and operations modules."}
            </p>

            <div className="mt-6">
              <LoginForm accentColor={accent} />
            </div>
          </div>

        </div>
      </div>
    </main>
  );
}
