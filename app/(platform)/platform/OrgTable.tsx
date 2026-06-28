import { planLabel } from "@/lib/plan-labels";

export function OrgTable({ orgs }: { orgs: OrgRow[] }) {
  const fmtDate = (date: Date | null) => {
    if (!date) return "-";
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

  const BillingBadge = ({ status }: { status: string }) => {
    const cls: Record<string, string> = {
      TRIALING: "text-sky-600 bg-sky-500/10 border-sky-400/30",
      ACTIVE: "text-emerald-600 bg-emerald-500/10 border-emerald-400/30",
      PAST_DUE: "text-amber-600 bg-amber-500/10 border-amber-400/30",
      CANCELLED: "text-red-600 bg-red-500/10 border-red-400/30",
    };
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
          cls[status] || ""
        }`}
      >
        {status}
      </span>
    );
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-[var(--panel)]">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--line)] text-left text-xs font-semibold uppercase tracking-[0.15em] text-[var(--ink-muted)]">
            <th className="px-4 py-3">Name</th>
            <th className="px-4 py-3">Domain</th>
            <th className="px-4 py-3">Plan</th>
            <th className="px-4 py-3">Active</th>
            <th className="px-4 py-3">Billing</th>
            <th className="px-4 py-3">Trial Ends</th>
            <th className="px-4 py-3">Renewal</th>
            <th className="px-4 py-3">Users</th>
            <th className="px-4 py-3">Created</th>
          </tr>
        </thead>
        <tbody>
          {orgs.map((org) => (
            <tr
              key={org.id}
              className="border-b border-[var(--line)] last:border-0 hover:bg-[var(--panel-strong)]/50"
            >
              <td className="px-4 py-3">
                <a
                  href={`/platform-admin/orgs/${org.id}`}
                  className="font-medium text-[var(--ink)] hover:underline"
                >
                  {org.name}
                </a>
              </td>
              <td className="px-4 py-3 text-[var(--ink-muted)]">
                {org.domain || "-"}
              </td>
              <td className="px-4 py-3">
                <span className="rounded-full border border-[var(--line)] bg-[var(--panel-strong)] px-2 py-0.5 text-xs font-semibold text-[var(--ink-muted)]">
                  {planLabel(org.plan)}
                </span>
              </td>
              <td className="px-4 py-3">
                <span
                  className={`text-xs font-semibold ${
                    org.isActive ? "text-emerald-600" : "text-red-500"
                  }`}
                >
                  {org.isActive ? "Active" : "Inactive"}
                </span>
              </td>
              <td className="px-4 py-3">
                <BillingBadge status={org.billingStatus} />
              </td>
              <td className="px-4 py-3 text-[var(--ink-muted)]">
                {org.billingStatus === "TRIALING"
                  ? fmtDate(org.trialEndsAt)
                  : "-"}
              </td>
              <td className="px-4 py-3 text-[var(--ink-muted)]">
                {org.billingStatus === "ACTIVE"
                  ? fmtDate(org.planRenewsAt)
                  : "-"}
              </td>
              <td className="px-4 py-3 text-[var(--ink-muted)]">
                {org.userCount}
              </td>
              <td className="px-4 py-3 text-[var(--ink-muted)]">
                {fmtDate(org.createdAt)}
              </td>
            </tr>
          ))}
          {orgs.length === 0 && (
            <tr>
              <td colSpan={9} className="px-4 py-8 text-center text-[var(--ink-muted)]">
                No organisations found.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export type OrgRow = {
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
  userCount: number;
};