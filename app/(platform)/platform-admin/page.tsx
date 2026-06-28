import { redirect } from "next/navigation";
// @ts-nocheck
import { prisma } from "@/lib/prisma";
import { OrgTable } from "../platform/OrgTable";
import type { OrgRow } from "../platform/OrgTable";
import { planLabel } from "@/lib/plan-labels";

export const dynamic = "force-dynamic";

type OrgQueryRow = {
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  plan: string;
  billingStatus: string;
  isActive: boolean;
  trialEndsAt: Date | null;
  planRenewsAt: Date | null;
  planCancelledAt: Date | null;
  createdAt: Date;
  users: { id: string }[];
};

export default async function PlatformPage() {
  let rawOrgs: OrgQueryRow[] = [];

  try {
    rawOrgs = await prisma.organization.findMany({
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        name: true,
        slug: true,
        domain: true,
        plan: true,
        billingStatus: true,
        isActive: true,
        trialEndsAt: true,
        planRenewsAt: true,
        planCancelledAt: true,
        createdAt: true,
        users: { select: { id: true } },
      },
    });
  } catch {
    rawOrgs = [];
  }

  const orgs: OrgRow[] = rawOrgs.map((o) => ({
    id: o.id,
    name: o.name,
    slug: o.slug,
    domain: o.domain,
    plan: o.plan,
    billingStatus: o.billingStatus,
    isActive: o.isActive,
    trialEndsAt: o.trialEndsAt,
    planRenewsAt: o.planRenewsAt,
    planCancelledAt: o.planCancelledAt,
    createdAt: o.createdAt,
    userCount: o.users.length,
  }));

  const totalUsers = orgs.reduce((s, o) => s + o.userCount, 0);
  const activeOrgs = orgs.filter((o) => o.isActive).length;
  const trialingOrgs = orgs.filter((o) => o.billingStatus === "TRIALING").length;

  const planCounts = orgs.reduce<Record<string, number>>((acc, o) => {
    acc[o.plan] = (acc[o.plan] ?? 0) + 1;
    return acc;
  }, {});

  const PLAN_CHIP: Record<string, string> = {
    FREE: "border-[var(--line)] bg-[var(--panel-strong)] text-[var(--ink-muted)]",
    STARTER: "border-sky-400/30 bg-sky-500/10 text-sky-700 dark:text-sky-400",
    GROWTH: "border-orange-400/30 bg-orange-500/10 text-orange-700 dark:text-orange-400",
    PROFESSIONAL: "border-amber-400/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
    ENTERPRISE: "border-purple-400/30 bg-purple-500/10 text-purple-700 dark:text-purple-400",
  };

  const BILLING_BADGE: Record<string, string> = {
    TRIALING: "border-sky-400/30 bg-sky-500/10 text-sky-700 dark:text-sky-400",
    ACTIVE: "border-emerald-400/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
    PAST_DUE: "border-amber-400/30 bg-amber-500/10 text-amber-700 dark:text-amber-400",
    CANCELLED: "border-red-400/30 bg-red-500/10 text-red-700 dark:text-red-400",
  };

  const now = new Date();
  const sevenDaysFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const expiringTrials = orgs.filter(
    (o) =>
      o.billingStatus === "TRIALING" &&
      o.trialEndsAt &&
      o.trialEndsAt > now &&
      o.trialEndsAt <= sevenDaysFromNow
  );
  const upcomingRenewals = orgs.filter(
    (o) =>
      o.billingStatus === "ACTIVE" &&
      o.planRenewsAt &&
      o.planRenewsAt > now &&
      o.planRenewsAt <= sevenDaysFromNow
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-[var(--ink)]">Tenant Organisations</h1>
          <p className="mt-0.5 text-sm text-[var(--ink-muted)]">
            {orgs.length} registered · {activeOrgs} active · {totalUsers} total users
          </p>
        </div>
      </div>

      {/* Alerts */}
      {(expiringTrials.length > 0 || upcomingRenewals.length > 0) && (
        <div className="grid gap-3 md:grid-cols-2">
          {expiringTrials.length > 0 && (
            <div className="rounded-xl border border-amber-400/30 bg-amber-500/5 p-4">
              <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                ⚠️ Trials expiring soon ({expiringTrials.length})
              </h3>
              <ul className="mt-2 space-y-1 text-sm text-amber-600">
                {expiringTrials.map((org) => (
                  <li key={org.id}>
                    {org.name} — {new Date(org.trialEndsAt!).toLocaleDateString()}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {upcomingRenewals.length > 0 && (
            <div className="rounded-xl border border-sky-400/30 bg-sky-500/5 p-4">
              <h3 className="text-sm font-semibold text-sky-700 dark:text-sky-400">
                🔔 Upcoming renewals ({upcomingRenewals.length})
              </h3>
              <ul className="mt-2 space-y-1 text-sm text-sky-600">
                {upcomingRenewals.map((org) => (
                  <li key={org.id}>
                    {org.name} — {new Date(org.planRenewsAt!).toLocaleDateString()}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total Orgs", value: orgs.length, color: "text-[var(--ink)]" },
          { label: "Active", value: activeOrgs, color: "text-emerald-600" },
          { label: "Trialing", value: trialingOrgs, color: "text-sky-600" },
          { label: "Total Users", value: totalUsers, color: "text-[var(--ink)]" },
        ].map((m) => (
          <div
            key={m.label}
            className="rounded-xl border border-[var(--line)] bg-[var(--panel)] px-4 py-3"
          >
            <p className="text-[12px] font-bold uppercase tracking-[0.15em] text-[var(--ink-muted)]">
              {m.label}
            </p>
            <p className={`mt-1 text-xl font-bold tabular-nums ${m.color}`}>
              {m.value}
            </p>
          </div>
        ))}
      </div>

      {/* Plan + billing breakdown */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-6">
        {(["FREE", "STARTER", "GROWTH", "PROFESSIONAL", "ENTERPRISE"] as const).map(
          (plan) => (
            <div key={plan} className={`rounded-xl border px-4 py-3 ${PLAN_CHIP[plan]}`}>
              <p className="text-[12px] font-bold uppercase tracking-[0.15em] opacity-70">
                {planLabel(plan)}
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                {planCounts[plan] ?? 0}
              </p>
            </div>
          )
        )}
        {(["TRIALING", "ACTIVE", "PAST_DUE", "CANCELLED"] as const).map(
          (status) => (
            <div
              key={status}
              className={`rounded-xl border px-4 py-3 ${BILLING_BADGE[status]}`}
            >
              <p className="text-[12px] font-bold uppercase tracking-[0.15em] opacity-70">
                {status}
              </p>
              <p className="mt-1 text-2xl font-bold tabular-nums">
                {orgs.filter((o) => o.billingStatus === status).length}
              </p>
            </div>
          )
        )}
      </div>

      {/* Org table */}
      <OrgTable orgs={orgs} />
    </div>
  );
}