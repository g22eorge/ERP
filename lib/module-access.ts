import { redirect } from "next/navigation";
import { OrgModule } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { requireOrgSession } from "@/lib/org-context";
import { ALL_MODULES } from "@/lib/module-catalog";

export * from "@/lib/module-catalog";

const PLAN_DEFAULT_MODULES: Record<string, OrgModule[]> = {
  STARTER: ["JOBS", "INVOICING", "REPORTS", "SUBSCRIPTIONS"],
  GROWTH: ["JOBS", "INVOICING", "REPORTS", "SUBSCRIPTIONS", "INVENTORY", "COMPLAINTS", "FIELD"],
  ENTERPRISE: ALL_MODULES,
};

/** Returns the set of enabled modules for an org. */
export async function getOrgModules(orgId: string): Promise<Set<OrgModule>> {
  try {
    const [org, grants] = await Promise.all([
      prisma.organization.findUnique({
        where: { id: orgId },
        select: { plan: true },
      }),
      prisma.orgModuleGrant.findMany({
        where: { orgId },
        select: { module: true },
      }),
    ]);

    // Explicit grants take precedence
    if (grants.length > 0) {
      return new Set(grants.map((g) => g.module));
    }

    // No explicit grants: fall back to plan defaults
    if (!org) {
      return new Set(ALL_MODULES);
    }

    const defaultForPlan = PLAN_DEFAULT_MODULES[org.plan];
    if (defaultForPlan) {
      return new Set(defaultForPlan);
    }

    // Unknown plan → allow all
    return new Set(ALL_MODULES);
  } catch {
    // Table missing or DB error → permissive fallback
    return new Set(ALL_MODULES);
  }
}

/** Server-side guard: redirects to /dashboard if the module is not granted.
 *  Admins bypass plan/module restrictions. */
export async function requireModule(module: OrgModule): Promise<void> {
  const { orgId, user } = await requireOrgSession();
  // Admin: allow all modules regardless of plan/grants
  if (user.role === "ADMIN") {
    return;
  }
  const enabled = await getOrgModules(orgId);
  if (!enabled.has(module)) {
    redirect("/dashboard?blocked=module");
  }
}
