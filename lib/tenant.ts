import { normalizeHost } from "./org";
import { prisma } from "./prisma";

/**
 * Resolve an organization from the request host.
 * Strips port, lowercases, then looks up Organization by `domain` field.
 * Returns null if no matching organization is found.
 */
export async function resolveTenant(host: string | null | undefined): Promise<{
  id: string;
  name: string;
  slug: string;
  domain: string | null;
  plan: string;
} | null> {
  const normalizedHost = normalizeHost(host);
  if (!normalizedHost) return null;

  const org = await prisma.organization.findFirst({
    where: {
      domain: normalizedHost,
      isActive: true,
    },
    select: {
      id: true,
      name: true,
      slug: true,
      domain: true,
      plan: true,
    },
  });

  return org;
}
