import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

import { RegisterForm } from "./register-form";
import { AppLogoDark } from "@/components/ui/AppLogo";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { resolveTenant } from "@/lib/tenant";
import { getPageOverride } from "@/lib/page-overrides";
import { PageRenderer } from "@/components/pages/PageRenderer";

export default async function RegisterPage() {
  const session = await getSession();
  const validUser = session?.user
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { id: true, isActive: true, orgId: true },
      })
    : null;

  if (validUser?.isActive && validUser.orgId) redirect("/dashboard");
  if (validUser?.isActive) redirect("/onboarding");

  // Resolve tenant from host (only Duuka should reach this page)
   const headersList = await headers();
   const host = headersList.get("host");
   const org = host ? await resolveTenant(host) : null;
   const orgSlug = org?.slug ?? "duuka";
   const orgName = org?.name ?? "Service Portal";

   const isDuukaPlatform = orgSlug === "duuka";

  // Per‑tenant domains should redirect to the platform for registration
  if (!isDuukaPlatform) {
    redirect("https://duuka.test/register");
  }

  // Check for override (only Duuka platform registration)
  const override = org ? await getPageOverride(org.id, "register") : null;

  if (override) {
    return (
      <PageRenderer orgName={orgName} override={override}>
        <div className=" rounded-2xl border p-6" style={{ borderColor: "var(--line)", backgroundColor: "var(--panel)" }}>
          <h2 className="text-xl font-semibold text-[var(--ink)]">Create your account</h2>
          <p className="mt-1.5 text-sm text-[var(--ink-muted)]">Start managing your ICT business in minutes — no credit card needed.</p>
          <div className="mt-6">
            <RegisterForm accentColor="#4F8EF7" />
          </div>
          <p className="mt-6 text-center text-xs text-[var(--ink-muted)]">
            Already have an account?{" "}
            <Link href="/login" className="text-[var(--accent)]/70 hover:underline">Sign in</Link>
          </p>
        </div>
      </PageRenderer>
    );
  }

  // Default register page (complex)
  return (
    <main className="min-h-dvh" style={{ backgroundColor: "#030712" }}>
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/2 top-0 h-[500px] w-[700px] -translate-x-1/2 rounded-full blur-[120px]" style={{ backgroundColor: "rgba(79,142,247,0.08)" }} />
      </div>

      <div className="grid min-h-dvh grid-cols-1 lg:grid-cols-[1fr_1fr]">

        {/* ── Left: branding panel ── */}
        <section
          className="relative hidden flex-col justify-between overflow-hidden p-12 lg:flex"
          style={{ background: "linear-gradient(150deg, #030712 0%, #0a1628 50%, #030712 100%)" }}
        >
          <div className="pointer-events-none absolute -left-16 top-1/3 h-80 w-80 rounded-full blur-[80px]" style={{ backgroundColor: "rgba(79,142,247,0.1)" }} />
          <div className="pointer-events-none absolute -right-10 bottom-20 h-60 w-60 rounded-full blur-[60px]" style={{ backgroundColor: "rgba(79,142,247,0.06)" }} />

          <div className="relative">
            <AppLogoDark height={52} priority />
          </div>

          <div className="relative space-y-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#4F8EF7]/70">{orgName}</p>
              <h1 className="mt-3 text-3xl font-semibold leading-snug text-white xl:text-4xl">
                Start your 14‑day<br />free trial today
              </h1>
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/55">
                Set up your ICT business portal in 60 seconds. Get your own custom domain, branding, and full access to all modules.
              </p>
            </div>

            <div className="space-y-3">
              {[
                { icon: "◈", text: "14‑day free trial — no credit card required" },
                { icon: "◈", text: "Your own custom domain and branding" },
                { icon: "◈", text: "All modules included during trial" },
                { icon: "◈", text: "Cancel anytime, no lock‑in" },
              ].map((item) => (
                <div key={item.text} className="flex items-start gap-3">
                  <span className="mt-0.5 text-[#4F8EF7]/60 text-xs">{item.icon}</span>
                  <p className="text-sm text-white/55">{item.text}</p>
                </div>
              ))}
            </div>
          </div>

          <p className="relative text-[13px] text-white/25">© {new Date().getFullYear()} {orgName}</p>
        </section>

        {/* ── Right: register form ── */}
        <section className="flex min-h-dvh items-center justify-center px-5 py-10 lg:min-h-0" style={{ backgroundColor: "#030712ee" }}>
          <div className="w-full max-w-sm">

            {/* Mobile logo */}
            <div className="mb-8 flex justify-center lg:hidden">
              <AppLogoDark height={64} priority />
            </div>

            {/* Desktop logo row */}
            <div className="mb-8 hidden lg:flex">
              <AppLogoDark height={48} priority />
            </div>

            <h2 className="text-2xl font-semibold text-white">Create your account</h2>
            <p className="mt-1.5 text-sm text-white/40">Start managing your ICT business in minutes — no credit card needed.</p>

            <div className="mt-8">
              <RegisterForm accentColor="#4F8EF7" />
            </div>

            <p className="mt-6 text-center text-xs text-white/30">
              Already have an account?{" "}
              <Link href="/login" className="text-[#4F8EF7]/70 transition hover:text-[#4F8EF7]">
                Sign in
              </Link>
            </p>
          </div>
        </section>

      </div>
    </main>
  );
}
