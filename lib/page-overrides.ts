import { prisma } from "@/lib/prisma";
import { requireOrgSession } from "@/lib/org-context";

export type PageKey = "home" | "login" | "register" | "dashboard";

export async function getPageOverride(orgId: string, pageKey: PageKey) {
  const record = await prisma.pageOverride.findUnique({
    where: { orgId_pageKey: { orgId, pageKey } },
  });
  if (!record) return null;
  return {
    ...record,
    content: (record.content as Record<string, unknown> | null) ?? undefined,
  };
}

export async function savePageOverride(orgId: string, pageKey: PageKey, data: { layout?: string | null; content?: unknown }) {
  // Build payload with proper Prisma JSON type
  const payload: any = {};
  if (data.layout !== undefined) payload.layout = data.layout;
  if (data.content !== undefined) payload.content = data.content; // cast any already from unknown after assignment

  return await prisma.pageOverride.upsert({
    where: { orgId_pageKey: { orgId, pageKey } },
    update: payload,
    create: { orgId, pageKey, ...payload },
  });
}

export async function deletePageOverride(orgId: string, pageKey: PageKey) {
  return await prisma.pageOverride.delete({
    where: { orgId_pageKey: { orgId, pageKey } },
  }).catch(() => null);
}

export async function listPageOverrides(orgId: string) {
  return await prisma.pageOverride.findMany({
    where: { orgId },
    orderBy: { updatedAt: "desc" },
  });
}
