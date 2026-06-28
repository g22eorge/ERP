import { requireOrgSession } from "@/lib/org-context";
import { can } from "@/lib/permissions";
import { redirect } from "next/navigation";
import Link from "next/link";
import { getPageOverride, savePageOverride, deletePageOverride, type PageKey } from "@/lib/page-overrides";
import { z } from "zod";

type HomeContent = {
  heroTitle: string;
  heroSubtitle: string;
  heroImage?: string;
  features: Array<{ title: string; description: string }>;
  showTicketForm: boolean;
  showComplaintForm: boolean;
  contactPhone?: string;
  contactEmail?: string;
  contactWhatsApp?: string;
};

type LoginContent = {
  title: string;
  subtitle?: string;
  showLogo: boolean;
};

type DashboardContent = {
  welcomeMessage: string;
  quickLinksTitle: string;
  showModules: boolean;
};

const HOME_SCHEMA = z.object({
  heroTitle: z.string().max(120),
  heroSubtitle: z.string().max(200),
  heroImage: z.string().optional(),
  features: z.array(z.object({
    title: z.string().max(60),
    description: z.string().max(120),
  })).max(6),
  showTicketForm: z.boolean(),
  showComplaintForm: z.boolean(),
  contactPhone: z.string().optional(),
  contactEmail: z.string().email().optional().or(z.string().max(0)),
  contactWhatsApp: z.string().optional(),
});

const LOGIN_SCHEMA = z.object({
  title: z.string().max(60),
  subtitle: z.string().max(120).optional(),
  showLogo: z.boolean(),
});

const DASHBOARD_SCHEMA = z.object({
  welcomeMessage: z.string().max(200),
  quickLinksTitle: z.string().max(60),
  showModules: z.boolean(),
});

function defaultHome(): HomeContent {
  return {
    heroTitle: "",
    heroSubtitle: "",
    heroImage: "",
    features: [],
    showTicketForm: true,
    showComplaintForm: true,
    contactPhone: "",
    contactEmail: "",
    contactWhatsApp: "",
  };
}

function defaultLogin(): LoginContent {
  return { title: "Staff Login", subtitle: "", showLogo: true };
}

function defaultDashboard(): DashboardContent {
  return { welcomeMessage: "", quickLinksTitle: "Quick Links", showModules: true };
}

export default async function EditPageSettingsPage({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { user, orgId } = await requireOrgSession();
  if (!can.manageUsers(user)) redirect("/dashboard");

  const { key } = await params;
  if (!["home", "login", "dashboard"].includes(key)) {
    redirect("/settings/pages");
  }
  const pageKey = key as PageKey;

  const existing = await getPageOverride(orgId, pageKey);
  const raw = existing?.content as Record<string, unknown> | undefined;

  // Prepare initial values per page type
  let home: HomeContent | null = null;
  let login: LoginContent | null = null;
  let dashboard: DashboardContent | null = null;

  if (pageKey === "home") {
    home = { ...defaultHome(), ...raw } as HomeContent;
    // Ensure features array exists
    if (!home.features) home.features = [];
  } else if (pageKey === "login") {
    login = { ...defaultLogin(), ...raw } as LoginContent;
  } else if (pageKey === "dashboard") {
    dashboard = { ...defaultDashboard(), ...raw } as DashboardContent;
  }

  async function saveAction(formData: FormData) {
    "use server";
    const { user: currentUser, orgId: saveOrgId } = await requireOrgSession();
    if (!can.manageUsers(currentUser)) redirect("/settings/pages");

    switch (pageKey) {
      case "home": {
        const data = HOME_SCHEMA.parse({
          heroTitle: String(formData.get("heroTitle") ?? ""),
          heroSubtitle: String(formData.get("heroSubtitle") ?? ""),
          heroImage: String(formData.get("heroImage") ?? ""),
          features: (formData.getAll("featureTitle") as string[]).map((title, i) => ({
            title,
            description: String(formData.getAll("featureDesc")[i] ?? ""),
          })).filter(f => f.title.trim() !== ""),
          showTicketForm: formData.has("showTicketForm"),
          showComplaintForm: formData.has("showComplaintForm"),
          contactPhone: String(formData.get("contactPhone") ?? ""),
          contactEmail: String(formData.get("contactEmail") ?? ""),
          contactWhatsApp: String(formData.get("contactWhatsApp") ?? ""),
        });
        await savePageOverride(saveOrgId, pageKey, { content: data });
        break;
      }
      case "login": {
        const data = LOGIN_SCHEMA.parse({
          title: String(formData.get("loginTitle") ?? ""),
          subtitle: String(formData.get("loginSubtitle") ?? ""),
          showLogo: formData.has("showLogo"),
        });
        await savePageOverride(saveOrgId, pageKey, { content: data });
        break;
      }
      case "dashboard": {
        const data = DASHBOARD_SCHEMA.parse({
          welcomeMessage: String(formData.get("welcomeMessage") ?? ""),
          quickLinksTitle: String(formData.get("quickLinksTitle") ?? ""),
          showModules: formData.has("showModules"),
        });
        await savePageOverride(saveOrgId, pageKey, { content: data });
        break;
      }
      default:
        break;
    }
    redirect(`/settings/pages?saved=1`);
  }

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex items-center gap-2 text-sm text-[var(--ink-muted)]">
        <Link href="/settings/pages" className="hover:underline">Pages</Link>
        <span>/</span>
        <span className="text-[var(--ink)]">{key}</span>
      </div>

      <div className="panel-shadow rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4">
        <p className="mb-4 text-[13px] text-[var(--ink-muted)]">
          Customize this page. Changes are applied immediately when visitors access your domain.
        </p>

        <form action={saveAction} className="space-y-6">
          {/* Home Page Fields */}
          {pageKey === "home" && home !== null && (
            <>
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-[var(--ink)]">Hero title (max 120 chars)</label>
                <input name="heroTitle" defaultValue={home.heroTitle} maxLength={120} required className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-[13px] outline-none focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/14" />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-[var(--ink)]">Hero subtitle (max 200 chars)</label>
                <textarea name="heroSubtitle" defaultValue={home.heroSubtitle} maxLength={200} rows={3} className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-[13px] outline-none focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/14" />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-[var(--ink)]">Hero image URL (optional)</label>
                <input name="heroImage" defaultValue={home.heroImage ?? ""} type="url" className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-[13px] outline-none focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/14" />
                {home.heroImage && (
                  <p className="mt-1 text-xs text-[var(--ink-muted)]">Current image set.</p>
                )}
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-[13px] font-semibold text-[var(--ink)]">Features (max 6)</label>
                  <span className="text-xs text-[var(--ink-muted)]">Leave blank to use default</span>
                </div>
                {(() => {
                  const feats = home.features;
                  const count = feats.length;
                  const total = Math.max(count, 6);
                  const items: Array<{ title: string; description: string }> = [];
                  for (let i = 0; i < total; i++) {
                    if (i < count) {
                      items.push({ title: feats[i].title, description: feats[i].description });
                    } else {
                      items.push({ title: "", description: "" });
                    }
                  }
                  return items;
                })().map((f, idx) => (
                  <div key={idx} className="mb-4 rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] p-3">
                    <div className="mb-2">
                      <label className="mb-1 block text-xs text-[var(--ink-muted)]">Feature {idx + 1} title (max 60 chars)</label>
                      <input name={`featureTitle${idx}`} defaultValue={f.title} maxLength={60} className="w-full rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1.5 text-[13px] outline-none focus:border-[var(--accent)]/50" />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs text-[var(--ink-muted)]">Description (max 120 chars)</label>
                      <textarea name={`featureDesc${idx}`} defaultValue={f.description} maxLength={120} rows={2} className="w-full rounded border border-[var(--line)] bg-[var(--panel)] px-2 py-1.5 text-[13px] outline-none focus:border-[var(--accent)]/50" />
                    </div>
                  </div>
                ))}
              </div>

              {/* Forms & Contact */}
              <div className="border-t border-[var(--line)] pt-4">
                <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.2em] text-[var(--ink-muted)]/70">Forms on landing page</p>
                <div className="flex flex-wrap gap-4">
                  <label className="inline-flex items-center gap-2 text-[13px] text-[var(--ink)]">
                    <input type="hidden" name="showTicketForm" value="off" />
                    <input type="checkbox" name="showTicketForm" defaultChecked={home.showTicketForm} className="h-4 w-4 rounded border-[var(--line)]" />
                    Show Support Ticket form
                  </label>
                  <label className="inline-flex items-center gap-2 text-[13px] text-[var(--ink)]">
                    <input type="hidden" name="showComplaintForm" value="off" />
                    <input type="checkbox" name="showComplaintForm" defaultChecked={home.showComplaintForm} className="h-4 w-4 rounded border-[var(--line)]" />
                    Show Complaint form
                  </label>
                </div>
              </div>

              <div className="border-t border-[var(--line)] pt-4">
                <p className="mb-3 text-[12px] font-bold uppercase tracking-[0.2em] text-[var(--ink-muted)]/70">Contact information (optional overrides)</p>
                <p className="mb-3 text-xs text-[var(--ink-muted)]">Leave blank to use organization defaults from branding settings.</p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[13px] font-semibold text-[var(--ink)]">Phone number</label>
                    <input name="contactPhone" defaultValue={home.contactPhone ?? ""} placeholder="e.g. +256 123 456 789" className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-[13px] outline-none focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/14" />
                  </div>
                  <div>
                    <label className="mb-1 block text-[13px] font-semibold text-[var(--ink)]">Email address</label>
                    <input name="contactEmail" type="email" defaultValue={home.contactEmail ?? ""} placeholder="e.g. info@company.com" className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-[13px] outline-none focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/14" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[13px] font-semibold text-[var(--ink)]">WhatsApp link (optional)</label>
                    <input name="contactWhatsApp" defaultValue={home.contactWhatsApp ?? ""} placeholder="https://wa.me/256700000000" className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-[13px] outline-none focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/14" />
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Login Page Fields */}
          {pageKey === "login" && login !== null && (
            <>
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-[var(--ink)]">Page title</label>
                <input name="loginTitle" defaultValue={login.title} maxLength={60} required className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-[13px] outline-none focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/14" />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-[var(--ink)]">Subtitle (optional)</label>
                <textarea name="loginSubtitle" defaultValue={login.subtitle ?? ""} maxLength={120} rows={2} className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-[13px] outline-none focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/14" />
              </div>
              <div className="flex items-center gap-2">
                <input id="showLogo" name="showLogo" type="checkbox" defaultChecked={login.showLogo} className="h-4 w-4 rounded border-[var(--line)]" />
                <label htmlFor="showLogo" className="text-[13px] text-[var(--ink)]">Show company logo on login page</label>
              </div>
            </>
          )}

          {/* Dashboard Page Fields */}
          {pageKey === "dashboard" && dashboard !== null && (
            <>
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-[var(--ink)]">Welcome message</label>
                <textarea name="welcomeMessage" defaultValue={dashboard.welcomeMessage} maxLength={200} rows={3} className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-[13px] outline-none focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/14" />
              </div>
              <div>
                <label className="mb-1 block text-[13px] font-semibold text-[var(--ink)]">Quick links section title</label>
                <input name="quickLinksTitle" defaultValue={dashboard.quickLinksTitle} maxLength={60} className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-[13px] outline-none focus:border-[var(--accent)]/50 focus:ring-2 focus:ring-[var(--accent)]/14" />
              </div>
              <div className="flex items-center gap-2">
                <input id="showModules" name="showModules" type="checkbox" defaultChecked={dashboard.showModules} className="h-4 w-4 rounded border-[var(--line)]" />
                <label htmlFor="showModules" className="text-[13px] text-[var(--ink)]">Show enabled modules section</label>
              </div>
            </>
          )}

          <div className="border-t border-[var(--line)] pt-4">
            <button type="submit" className="btn-premium rounded-lg px-4 py-1.5 text-[13px]">
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
