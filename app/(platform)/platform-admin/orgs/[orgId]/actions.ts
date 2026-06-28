"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function toggleOrgActive(orgId: string, isActive: boolean) {
  await prisma.organization.update({ where: { id: orgId }, data: { isActive } });
  revalidatePath("/platform-admin");
}

export async function updateOrgDetails(orgId: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "").trim();
  const domain = String(formData.get("domain") ?? "").trim() || null;
  const homepageUrl = String(formData.get("homepageUrl") ?? "").trim() || null;
  const licenseKey = String(formData.get("licenseKey") ?? "").trim() || null;
  const licenseExpiresRaw = String(formData.get("licenseExpires") ?? "").trim();
  let licenseExpires: Date | null = null;
  if (licenseExpiresRaw) {
    const parsed = new Date(licenseExpiresRaw);
    if (!isNaN(parsed.getTime())) {
      licenseExpires = parsed;
    }
  }

  await prisma.organization.update({
    where: { id: orgId },
    data: {
      name,
      slug,
      domain,
      homepageUrl,
      licenseKey,
      licenseExpires,
    },
  });
  revalidatePath(`/platform-admin/orgs/${orgId}`);
}
