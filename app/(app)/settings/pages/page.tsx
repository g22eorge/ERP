import { requireOrgSession } from "@/lib/org-context";
import { can } from "@/lib/permissions";
import { redirect } from "next/navigation";
import Link from "next/link";
import { listPageOverrides, deletePageOverride } from "@/lib/page-overrides";
import type { PageKey } from "@/lib/page-overrides";

const PAGE_KEYS: { key: PageKey; label: string; description: string }[] = [
  { key: "home", label: "Home Page", description: "Public landing page for your domain" },
  { key: "login", label: "Login Page", description: "Sign in page" },
  // Register page is platform-only; hide for tenants
  { key: "dashboard", label: "Dashboard", description: "Main app dashboard" },
];

export default async function PagesSettingsPage() {
  const { user, orgId } = await requireOrgSession();
  if (!can.manageUsers(user)) redirect("/dashboard");

  const overrides = await listPageOverrides(orgId);
  const map = new Map(overrides.map((o) => [o.pageKey, o]));

  return (
    <div className="min-w-0 space-y-4">
      <div className="panel-shadow rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4">
        <p className="mb-4 text-[13px] text-[var(--ink-muted)]">
          Customize the look and content of key pages for your tenant. Each page can have a custom layout and structured content. Branding (logo, colors) is automatically applied from your organization settings.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {PAGE_KEYS.map(({ key, label, description }) => {
            const existing = map.get(key);
            return (
              <div key={key} className="rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-[var(--ink)]">{label}</p>
                    <p className="text-xs text-[var(--ink-muted)]">{description}</p>
                  </div>
                  {existing && (
                    <span className="rounded-full bg-[var(--accent)]/10 px-2 py-0.5 text-[11px] font-semibold text-[var(--accent)]">
                      Customized
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/settings/pages/${key}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--line)] bg-[var(--panel)] px-3 py-1.5 text-[12px] font-medium hover:bg-[var(--panel-strong)]"
                  >
                    {existing ? "Edit override" : "Create override"}
                  </Link>
                  {existing && (
                    <form
                      action={async () => {
                        "use server";
                        await deletePageOverride(orgId, key);
                        redirect("/settings/pages");
                      }}
                    >
                      <button
                        type="submit"
                        className="rounded-lg border border-red-400/30 bg-red-500/10 px-3 py-1.5 text-[12px] font-medium text-red-700 hover:bg-red-500/20"
                      >
                        Remove
                      </button>
                    </form>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
