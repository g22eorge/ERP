"use client";

import { AppSidebar } from "@/components/layout/AppSidebar";
import type { OrgModule, Role } from "@prisma/client";

type SidebarProps = {
  role: Role;
  permissions?: string[];
  isPlatformAdmin?: boolean;
  enabledModules?: Set<OrgModule>;
  orgName?: string | null;
  orgId?: string | null;
  badges?: Record<string, number | undefined>;
};

export function ClientOnlySidebar({ role, permissions, isPlatformAdmin, orgName, orgId, enabledModules, badges }: SidebarProps) {
  return <AppSidebar role={role} permissions={permissions} isPlatformAdmin={isPlatformAdmin} orgName={orgName} orgId={orgId} enabledModules={enabledModules} badges={badges} />;
}
