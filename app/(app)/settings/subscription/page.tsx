export const dynamic = "force-dynamic";

import { requireOrgSession } from "@/lib/org-context";
import { planLabel } from "@/lib/plan-labels";
import { formatEATDate } from "@/lib/date-eat";

function Card({ title, value }: { title: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4">
      <p className="text-xs font-bold uppercase tracking-[0.15em] text-[var(--ink-muted)]">{title}</p>
      <p className="mt-2 text-xl font-bold text-[var(--ink)]">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const cls: Record<string, string> = {
    TRIALING: "text-sky-600 bg-sky-500/10 border-sky-400/30",
    ACTIVE: "text-emerald-600 bg-emerald-500/10 border-emerald-400/30",
    PAST_DUE: "text-amber-600 bg-amber-500/10 border-amber-400/30",
    CANCELLED: "text-red-600 bg-red-500/10 border-red-400/30",
  };
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cls[status] || ""}`}>
      {status}
    </span>
  );
}

export default async function SubscriptionPage() {
  const { user, orgId, org } = await requireOrgSession();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-[var(--ink)]">Subscription</h1>
      </div>

      {/* Summary cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card title="Plan" value={planLabel(org.plan)} />
        <Card title="Status" value={<StatusBadge status={org.billingStatus} />} />
        {org.billingStatus === "TRIALING" && org.trialEndsAt && (
          <Card title="Trial ends" value={formatEATDate(org.trialEndsAt)} />
        )}
        {(org.billingStatus === "ACTIVE" || org.billingStatus === "PAST_DUE") && org.planRenewsAt && (
          <Card title="Next renewal" value={formatEATDate(org.planRenewsAt)} />
        )}
      </div>

      {/* Info box */}
      <div className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent)]/5 p-4">
        <p className="text-sm text-[var(--ink)]">
          Need to update your subscription or payment method? Contact{" "}
          <a href="mailto:support@eagleinfosolutions.com" className="text-[var(--accent)] hover:underline">
            support@eagleinfosolutions.com
          </a>.
        </p>
      </div>
    </div>
  );
}
