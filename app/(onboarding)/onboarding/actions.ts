"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { OrgModule } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";
import { sendWelcomeEmail } from "@/lib/email";
import { ALL_MODULES, recommendPlanForModules } from "@/lib/module-access";

const schema = z.object({
  businessName: z.string().min(2, "Business name must be at least 2 characters").max(100),
  slug: z
    .string()
    .min(2)
    .max(50)
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens"),
  modules: z.array(z.nativeEnum(OrgModule)).min(1, "Select at least one module"),
});

function toSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 50);
}

export type CreateOrgState = {
  error?: string;
  fieldErrors?: { businessName?: string[]; slug?: string[]; modules?: string[] };
};

export async function createOrganization(
  _prev: CreateOrgState,
  formData: FormData,
): Promise<CreateOrgState> {
  const session = await requireSession();

  const modulesRaw = formData.getAll("module") as string[];
  const businessNameRaw = formData.get("businessName") as string;

  const raw = {
    businessName: businessNameRaw,
    slug: toSlug(businessNameRaw ?? ""),
    modules: modulesRaw.length > 0 ? modulesRaw : ALL_MODULES,
  };

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { businessName, slug, modules } = parsed.data;

  // Check if user already has an org.
  const existingUser = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { orgId: true },
  });

  if (existingUser?.orgId) {
    redirect("/dashboard");
  }

  // Check slug uniqueness.
  const slugTaken = await prisma.organization.findUnique({ where: { slug } });
  if (slugTaken) {
    return { error: "That business name is already taken. Try a different one." };
  }

  // Determine the plan tier that satisfies all selected modules.
  const recommendedPlan = recommendPlanForModules(modules);

  const trialEndsAt = new Date();
  trialEndsAt.setDate(trialEndsAt.getDate() + 60);

  // Compute temporary domain (subdomain of the base tenant domain)
  const tenantBaseDomain = process.env.NEXT_PUBLIC_TENANT_BASE_DOMAIN ?? "duuka.test";
  const domain = `${slug}.${tenantBaseDomain}`;

  await prisma.$transaction(async (tx) => {
    const org = await tx.organization.create({
      data: {
        name: businessName,
        slug,
        domain,
        trialEndsAt,
        billingStatus: "TRIALING",
        plan: recommendedPlan,
      },
    });

    await tx.user.update({
      where: { id: session.user.id },
      data: { orgId: org.id, role: "ADMIN" },
    });

    // Seed default branding settings for this org.
    await tx.documentBrandingSettings.create({
      data: { orgId: org.id },
    });

    // Grant only the modules the client selected.
    await tx.orgModuleGrant.createMany({
      data: modules.map((module) => ({ orgId: org.id, module })),
    });
  });

  void sendWelcomeEmail(session.user.email, session.user.name, businessName);

  // Redirect to the new tenant's domain dashboard
  redirect(`https://${domain}/dashboard`);
}
