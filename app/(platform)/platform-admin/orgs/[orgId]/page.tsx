import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { planLabel } from "@/lib/plan-labels";
import * as Actions from "./actions";

export const dynamic = "force-dynamic";

export default async function PlatformAdminOrgPage({ params }: { params: Promise<{ orgId: string }> }) {
  const { orgId } = await params;

  if (!orgId) {
    return <div className="p-8 text-red-600">Missing org ID</div>;
  }

  const org = await prisma.organization.findUnique({
    where: { id: orgId },
    include: {
      users: { select: { id: true, name: true, email: true, role: true, isActive: true, createdAt: true } },
      moduleGrants: { select: { module: true } },
      _count: { select: { clients: true } },
    },
  });

  if (!org) {
    return (
      <div className="flex h-96 items-center justify-center text-[var(--ink-muted)]">
        <p>Organisation not found.</p>
      </div>
    );
  }

  const activeStaff = org.users.filter((u) => u.isActive).length;

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <Link href="/platform-admin" className="text-[var(--ink-muted)] hover:text-[var(--ink)]">Organisations</Link>
        <span className="text-[var(--ink-muted)]">/</span>
        <span className="text-[var(--ink)]">{org.name}</span>
      </div>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-[var(--ink)]">{org.name}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 text-xs font-semibold text-sky-700 dark:text-sky-400">
              {org.billingStatus}
            </span>
            <span className="rounded-full border border-[var(--line)] bg-[var(--panel-strong)] px-2 py-0.5 text-xs font-semibold text-[var(--ink-muted)]">
              {planLabel(org.plan)}
            </span>
            <span className="text-xs text-[var(--ink-muted)]">
              {org.domain ? `${org.domain} · ` : ""}Created {new Date(org.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
        <form action={Actions.toggleOrgActive.bind(null, org.id, !org.isActive)}>
          <button
            type="submit"
            className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              org.isActive
                ? "border-red-400/30 bg-red-500/10 text-red-700 hover:bg-red-500/20 dark:text-red-400"
                : "border-emerald-400/30 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-400"
            }`}
          >
            {org.isActive ? "Deactivate" : "Activate"}
          </button>
        </form>
      </div>
      {/* Basic Information Edit Form */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4">
        <h2 className="text-sm font-bold text-[var(--ink)] mb-3">Basic Information</h2>
        <form action={Actions.updateOrgDetails.bind(null, orgId)} className="space-y-3">
          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)]">Name</label>
            <input
              name="name"
              defaultValue={org.name}
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)]">Slug</label>
            <input
              name="slug"
              defaultValue={org.slug}
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)]">Domain</label>
            <input
              name="domain"
              defaultValue={org.domain ?? ""}
              placeholder="e.g. tiis.test"
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)]">Homepage URL</label>
            <input
              name="homepageUrl"
              defaultValue={org.homepageUrl ?? ""}
              placeholder="https://example.com"
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)]">License Key</label>
            <input
              name="licenseKey"
              defaultValue={org.licenseKey ?? ""}
              placeholder="License key"
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-[var(--ink-muted)]">License Expires</label>
            <input
              name="licenseExpires"
              type="date"
              defaultValue={org.licenseExpires ? org.licenseExpires.toISOString().split('T')[0] : ""}
              className="w-full rounded-lg border border-[var(--line)] bg-[var(--panel-strong)] px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg px-3 py-1.5 text-sm font-semibold text-white"
            style={{ background: "var(--accent)" }}
          >
            Save Changes
          </button>
        </form>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Plan", value: planLabel(org.plan) },
          { label: "Staff", value: org.users.length },
          { label: "Active Staff", value: activeStaff },
          { label: "Clients", value: org._count.clients },
        ].map((m) => (
          <div key={m.label} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] px-4 py-3">
            <p className="text-[12px] font-bold uppercase tracking-[0.15em] text-[var(--ink-muted)]">{m.label}</p>
            <p className="mt-1 text-xl font-bold text-[var(--ink)]">{m.value}</p>
          </div>
        ))}
      </div>

      {/* Modules */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4">
        <h2 className="text-sm font-bold text-[var(--ink)]">Enabled Modules</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {org.moduleGrants.map((g) => (
            <span key={g.module} className="rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/5 px-3 py-1 text-xs font-semibold text-[var(--accent)]">
              {g.module}
            </span>
          ))}
          {org.moduleGrants.length === 0 && (
            <span className="text-xs text-[var(--ink-muted)]">No modules enabled</span>
          )}
        </div>
      </div>

      {/* Staff list */}
      <div className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4">
        <h2 className="text-sm font-bold text-[var(--ink)]">Staff Members ({org.users.length})</h2>
        <table className="mt-3 w-full text-sm">
          <thead>
            <tr className="border-b border-[var(--line)] text-left">
              <th className="pb-2 text-xs font-semibold text-[var(--ink-muted)]">Name</th>
              <th className="pb-2 text-xs font-semibold text-[var(--ink-muted)]">Email</th>
              <th className="pb-2 text-xs font-semibold text-[var(--ink-muted)]">Role</th>
              <th className="pb-2 text-xs font-semibold text-[var(--ink-muted)]">Status</th>
            </tr>
          </thead>
          <tbody>
            {org.users.map((u) => (
              <tr key={u.id} className="border-b border-[var(--line)] last:border-0">
                <td className="py-2 text-[var(--ink)]">{u.name}</td>
                <td className="py-2 text-[var(--ink-muted)]">{u.email}</td>
                <td className="py-2">
                  <span className="rounded-full border border-[var(--line)] bg-[var(--panel-strong)] px-2 py-0.5 text-xs font-semibold text-[var(--ink-muted)]">
                    {u.role}
                  </span>
                </td>
                <td className="py-2">
                  <span className={`text-xs font-semibold ${u.isActive ? "text-emerald-600" : "text-red-500"}`}>
                    {u.isActive ? "Active" : "Inactive"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {org.users.length === 0 && (
          <p className="mt-3 text-sm text-[var(--ink-muted)]">No staff members.</p>
        )}
      </div>
    </div>
  );
}
