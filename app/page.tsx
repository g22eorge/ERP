import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { AppLogoDark } from "@/components/ui/AppLogo";
import { getTenantTheme } from "@/lib/tenant-theme";
import { getPageOverride } from "@/lib/page-overrides";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const headersList = await headers();
  const orgName = headersList.get("x-org-name") ?? "Service Portal";
  return {
    title: `${orgName} — ICT Service Operations Platform`,
    description: `${orgName} is a customised platform for service operations, repairs, and ICT management.`,
    alternates: { canonical: "/" },
  };
}

const WA_PATH = "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.-378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z";

// Icons
function TicketIcon({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" style={{ width: size, height: size }} aria-hidden>
      <circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 12h.01" />
    </svg>
  );
}
function AlertIcon({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" style={{ width: size, height: size }} aria-hidden>
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}
function DeviceIcon({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" style={{ width: size, height: size }} aria-hidden>
      <rect x="5" y="2" width="14" height="20" rx="2" ry="2" /><line x1="12" y1="18" x2="12.01" y2="18" />
    </svg>
  );
}
function NetworkIcon({ size = 16 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" style={{ width: size, height: size }} aria-hidden>
      <rect x="16" y="16" width="6" height="6" rx="1" /><rect x="2" y="16" width="6" height="6" rx="1" /><rect x="9" y="2" width="6" height="6" rx="1" />
      <path d="M5 16v-3a1 1 0 011-1h12a1 1 0 011 1v3" /><path d="M12 12V8" />
    </svg>
  );
}

// Tenant Portal Landing (used for all tenants)
export function TenantPortalLanding({ 
  orgSlug, 
  orgName, 
  theme, 
  override,
  orgContact,
}: { 
  orgSlug: string; 
  orgName: string; 
  theme: ReturnType<typeof getTenantTheme>; 
  override?: { content?: Record<string, unknown> } | null;
  orgContact?: { contactPhone?: string | null; contactEmail?: string | null; contactWhatsApp?: string | null } | null;
}) {
  const accent = theme.accentColor;
  const content = override?.content ?? {};

  // Override-able fields (fallback to theme defaults or org contact)
  const heroTitle = (content.heroTitle as string) ?? theme.heroTagline;
  const heroSubtitle = (content.heroSubtitle as string) ?? theme.heroSubtitle;
  const heroImage = content.heroImage as string | undefined;
  const features = (content.features as Array<{ title: string; description: string }>) ?? [];
  const showTicketForm = content.showTicketForm !== false;
  const showComplaintForm = content.showComplaintForm !== false;
  const contactPhone = content.contactPhone as string | undefined ?? orgContact?.contactPhone ?? undefined;
  const contactEmail = content.contactEmail as string | undefined ?? orgContact?.contactEmail ?? undefined;
  const contactWhatsApp = content.contactWhatsApp as string | undefined ?? orgContact?.contactWhatsApp ?? undefined;

  return (
    <main className="relative min-h-screen overflow-x-hidden" style={{ backgroundColor: theme.bgColor, color: theme.textPrimary }}>
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute left-1/4 top-0 h-[500px] w-[500px] -translate-x-1/2 rounded-full blur-[140px]" style={{ backgroundColor: theme.glowColor }} />
        <div className="absolute right-0 top-1/4 h-[400px] w-[400px] rounded-full blur-[120px]" style={{ backgroundColor: theme.glowColor, opacity: 0.5 }} />
      </div>

      {/* Nav */}
      <nav className="sticky top-0 z-40 border-b" style={{ borderColor: theme.cardBorder, backgroundColor: `${theme.bgColor}cc`, backdropFilter: "blur(12px)" }}>
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-3">
            <AppLogoDark height={32} priority />
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login" className="rounded-lg border px-4 py-2 text-xs font-semibold transition hover:opacity-80" style={{ borderColor: theme.cardBorder, backgroundColor: "rgba(255,255,255,0.05)", color: theme.textSecondary }}>
              Staff Login
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-5xl px-4 pt-16 pb-12 text-center md:pt-24 md:pb-16">
        <div className="inline-flex items-center gap-2 rounded-full border px-4 py-1.5" style={{ borderColor: `${accent}33`, backgroundColor: theme.badgeBg }}>
          <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: accent }} />
          <span className="text-[13px] font-semibold tracking-wide" style={{ color: accent }}>{orgName} Service Portal</span>
        </div>

        <h1 className="mt-6 text-4xl font-black leading-[1.05] tracking-tight md:text-5xl">
          <span className="bg-clip-text text-transparent" style={{ backgroundImage: `linear-gradient(to right, ${theme.heroGradientFrom}, ${theme.heroGradientTo})` }}>
            {heroTitle}
          </span>
        </h1>

        {heroSubtitle && (
          <p className="mx-auto mt-5 max-w-lg text-sm leading-7" style={{ color: theme.textMuted }}>
            {heroSubtitle}
          </p>
        )}

        {heroImage && (
          <img src={heroImage} alt="" className="mx-auto mt-6 max-h-64 w-auto rounded-lg" />
        )}

        {(showTicketForm || showComplaintForm) && (
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {showTicketForm && (
              <a href="#support-ticket" className="inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition hover:opacity-80" style={{ borderColor: `${accent}33`, backgroundColor: `${accent}0d`, color: accent }}>
                <TicketIcon size={16} />
                Support Ticket
              </a>
            )}
            {showComplaintForm && (
              <Link href="/complaint" className="inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-semibold transition hover:opacity-80" style={{ borderColor: "rgba(239,68,68,0.2)", backgroundColor: "rgba(239,68,68,0.05)", color: "#EF4444" }}>
                <AlertIcon size={16} />
                Complaint
              </Link>
            )}
          </div>
        )}
      </section>

      {/* Features */}
      {features.length > 0 && (
        <section className="mx-auto max-w-5xl px-4 py-12">
          <h2 className="mb-8 text-center text-2xl font-semibold" style={{ color: theme.textPrimary }}>Features</h2>
           <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
             {features.map((f: any, i: number) => (
               <div key={i} className="rounded-xl border p-4" style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}>
                 <h3 className="mb-2 font-semibold" style={{ color: theme.textPrimary }}>{String(f.title)}</h3>
                 <p className="text-sm" style={{ color: theme.textMuted }}>{String(f.description)}</p>
               </div>
             ))}
           </div>
        </section>
      )}

      {/* Service Cards */}
        {(showTicketForm || showComplaintForm) && (
          <section className="mx-auto max-w-5xl px-4 pb-16">
            <div className="grid gap-4 md:grid-cols-2">
              {showTicketForm && (
                <a href="#support-ticket" className="group rounded-2xl border p-4 transition-all hover:opacity-90" style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}>
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: `${accent}1a`, color: accent }}>
                  {orgSlug === "nangs-gadgets" ? <DeviceIcon size={20} /> : orgSlug === "techserve" ? <NetworkIcon size={20} /> : <TicketIcon size={20} />}
                </div>
                <h3 className="text-base font-bold" style={{ color: theme.textPrimary }}>
                  {orgSlug === "nangs-gadgets" ? "Device Repair Request" : orgSlug === "techserve" ? "Enterprise ICT Support" : "ICT Support Ticket"}
                </h3>
                <p className="mt-1.5 text-[13px] leading-relaxed" style={{ color: theme.textMuted }}>
                  {orgSlug === "nangs-gadgets"
                    ? "Submit your device for professional repair — smartphones, tablets, laptops, and consumer electronics."
                    : orgSlug === "techserve"
                    ? "Enterprise infrastructure support — network, servers, cybersecurity, and IT systems."
                    : "Report hardware, software, network, or printer issues. No login required."}
                </p>
                <div className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold transition group-hover:gap-2" style={{ color: accent }}>
                  Open a ticket <span className="transition-transform group-hover:translate-x-0.5">→</span>
                </div>
              </a>
            )}

              {showComplaintForm && (
                <Link href="/complaint" className="group rounded-2xl border p-4 transition-all hover:opacity-90" style={{ borderColor: theme.cardBorder, backgroundColor: theme.cardBg }}>
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: "rgba(239,68,68,0.1)", color: "#EF4444" }}>
                  <AlertIcon size={20} />
                </div>
                <h3 className="text-base font-bold" style={{ color: theme.textPrimary }}>File a Complaint</h3>
                <p className="mt-1.5 text-[13px] leading-relaxed" style={{ color: theme.textMuted }}>
                  Had a bad experience? Tell us what went wrong. We take every complaint seriously.
                </p>
                <div className="mt-4 inline-flex items-center gap-1 text-[13px] font-semibold text-red-400 transition group-hover:gap-2">
                  Submit complaint <span className="transition-transform group-hover:translate-x-0.5">→</span>
                </div>
              </Link>
            )}
          </div>
        </section>
      )}

      {/* About */}
      <section className="mx-auto max-w-5xl px-4 py-12">
        <div className="rounded-2xl border p-4 text-center md:p-5" style={{ borderColor: theme.cardBorder, background: `linear-gradient(135deg, ${theme.cardBg}, transparent)` }}>
          <AppLogoDark height={48} className="mx-auto mb-4 justify-center" />
          <h3 className="text-lg font-bold" style={{ color: theme.textPrimary }}>{orgName}</h3>
          <p className="mx-auto mt-2 max-w-lg text-[13px] leading-relaxed" style={{ color: theme.textMuted }}>{theme.description}</p>
          {(contactPhone || contactEmail || contactWhatsApp) && (
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {contactWhatsApp && (
                <a
                  href={contactWhatsApp.startsWith("http") ? contactWhatsApp : `https://wa.me/${contactWhatsApp.replace(/\D/g,'')}?text=${encodeURIComponent(`Hi ${orgName}, I'm reaching out regarding your services.`)}`}
                  target="_blank" rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold shadow-[0_4px_20px_rgba(0,0,0,0.3)] transition hover:opacity-90"
                  style={{ background: theme.whatsappGradient, color: theme.ctaButtonText }}
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden><path d={WA_PATH}/></svg>
                  WhatsApp
                </a>
              )}
              {contactPhone && (
                <a href={`tel:${contactPhone.replace(/\D/g,'')}`} className="inline-flex items-center gap-2 rounded-xl border px-6 py-2.5 text-sm font-semibold transition hover:opacity-80" style={{ borderColor: theme.cardBorder, backgroundColor: "rgba(255,255,255,0.05)", color: theme.textSecondary }}>
                  {contactPhone}
                </a>
              )}
              {contactEmail && (
                <a href={`mailto:${contactEmail}`} className="inline-flex items-center gap-2 rounded-xl border px-6 py-2.5 text-sm font-semibold transition hover:opacity-80" style={{ borderColor: theme.cardBorder, backgroundColor: "rgba(255,255,255,0.05)", color: theme.textSecondary }}>
                  {contactEmail}
                </a>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t px-4 py-8" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            <div className="flex items-center gap-3">
              <AppLogoDark height={28} />
            </div>
            <nav className="flex flex-wrap items-center justify-center gap-4">
              <Link href="/complaint" className="text-xs font-semibold text-red-400/60 transition hover:text-red-400">Complaint</Link>
              <Link href="/login" className="text-xs font-semibold transition hover:opacity-80" style={{ color: theme.textMuted }}>Staff Login</Link>
            </nav>
          </div>
          <p className="mt-4 text-center text-[11px]" style={{ color: theme.textMuted, opacity: 0.5 }}>
            © {new Date().getFullYear()} {orgName}. All Rights Reserved.
          </p>
        </div>
      </footer>
    </main>
  );
}

// ── Page Router ───────────────────────────────────────────────────────────────

export default async function Page() {
  const session = await getSession();
  if (session?.user) redirect("/dashboard");

  const headersList = await headers();
  const host = headersList.get("host");
  const org = host ? await (await import("@/lib/tenant")).resolveTenant(host) : null;
  const orgSlug = org?.slug ?? "duuka";
  const orgName = org?.name ?? "Service Portal";

  // Find the organization to check for custom home override
  const orgRecord = await prisma.organization.findUnique({
    where: { slug: orgSlug },
    select: { 
      id: true, 
      name: true, 
      contactPhone: true, 
      contactEmail: true, 
      contactWhatsApp: true,
    },
  }).catch(() => null);

  const override = orgRecord ? await getPageOverride(orgRecord.id, "home") : null;

  const orgContact = orgRecord
    ? {
        contactPhone: orgRecord.contactPhone,
        contactEmail: orgRecord.contactEmail,
        contactWhatsApp: orgRecord.contactWhatsApp,
      }
    : undefined;

  // Always render the same tenant portal; customizations via theme + override
  const theme = getTenantTheme(orgSlug);
  return <TenantPortalLanding 
    orgSlug={orgSlug} 
    orgName={orgName} 
    theme={theme} 
    override={override} 
    orgContact={orgContact} 
  />;
}
