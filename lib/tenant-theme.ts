export type TenantVisualTheme = {
  id: string;
  name: string;
  slug: string;
  accentColor: string;
  bgColor: string;
  cardBg: string;
  cardBorder: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  gradientFrom: string;
  gradientTo: string;
  glowColor: string;
  badgeBg: string;
  badgeText: string;
  heroGradientFrom: string;
  heroGradientTo: string;
  heroGradientAccent: string;
  heroTagline: string;
  heroSubtitle: string;
  whatsappGradient: string;
  ctaButtonBg: string;
  ctaButtonText: string;
  formBg: string;
  formBorder: string;
  logoBoxBg: string;
  logoBoxText: string;
  supportCardAccent: string;
  complaintCardAccent: string;
  description: string;
};

export const TENANT_THEMES: Record<string, TenantVisualTheme> = {
  duuka: {
    id: "duuka",
    name: "Duuka Pro Max",
    slug: "duuka",
    accentColor: "#4F8EF7",
    bgColor: "#0a1628",
    cardBg: "rgba(255,255,255,0.03)",
    cardBorder: "rgba(255,255,255,0.08)",
    textPrimary: "#ffffff",
    textSecondary: "rgba(255,255,255,0.7)",
    textMuted: "rgba(255,255,255,0.4)",
    gradientFrom: "#60A5FA",
    gradientTo: "#3B82F6",
    glowColor: "rgba(79,142,247,0.12)",
    badgeBg: "rgba(79,142,247,0.05)",
    badgeText: "#4F8EF7",
    heroGradientFrom: "#60A5FA",
    heroGradientTo: "#4F8EF7",
    heroGradientAccent: "#3B82F6",
    heroTagline: "Helping Duuka Pro Max Deliver ICT Services Better",
    heroSubtitle: "A customised platform for managing service requests, jobs, clients, quotations, invoices, receipts, staff activity, and operational reports.",
    whatsappGradient: "linear-gradient(180deg,#60A5FA 0%,#3B82F6 100%)",
    ctaButtonBg: "#4F8EF7",
    ctaButtonText: "#000000",
    formBg: "rgba(255,255,255,0.02)",
    formBorder: "rgba(255,255,255,0.08)",
    logoBoxBg: "#4F8EF7",
    logoBoxText: "#ffffff",
    supportCardAccent: "#06B6D4",
    complaintCardAccent: "#EF4444",
    description: "A customised ICT service operations platform — managing service requests, jobs, clients, quotations, invoices, receipts, and operational reports.",
  },

  techserve: {
    id: "techserve",
    name: "Techserve ICT Solutions",
    slug: "techserve",
    accentColor: "#F59E0B",
    bgColor: "#0d1117",
    cardBg: "rgba(245,158,11,0.03)",
    cardBorder: "rgba(245,158,11,0.1)",
    textPrimary: "#ffffff",
    textSecondary: "rgba(255,255,255,0.75)",
    textMuted: "rgba(255,255,255,0.45)",
    gradientFrom: "#FBBF24",
    gradientTo: "#F59E0B",
    glowColor: "rgba(245,158,11,0.1)",
    badgeBg: "rgba(245,158,11,0.06)",
    badgeText: "#F59E0B",
    heroGradientFrom: "#FDE68A",
    heroGradientTo: "#F59E0B",
    heroGradientAccent: "#D97706",
    heroTagline: "Enterprise-Grade ICT Infrastructure & Support",
    heroSubtitle: "Comprehensive service operations platform for managing enterprise ICT infrastructure, network support, and technical operations across your organisation.",
    whatsappGradient: "linear-gradient(180deg,#FBBF24 0%,#F59E0B 100%)",
    ctaButtonBg: "#F59E0B",
    ctaButtonText: "#000000",
    formBg: "rgba(245,158,11,0.02)",
    formBorder: "rgba(245,158,11,0.1)",
    logoBoxBg: "#F59E0B",
    logoBoxText: "#000000",
    supportCardAccent: "#F59E0B",
    complaintCardAccent: "#EF4444",
    description: "Enterprise ICT infrastructure and support services — delivering reliable technology solutions, network management, and professional IT support for businesses.",
  },

  "nangs-gadgets": {
    id: "nangs-gadgets",
    name: "Nangs Gadgets",
    slug: "nangs-gadgets",
    accentColor: "#10B981",
    bgColor: "#020c14",
    cardBg: "rgba(16,185,129,0.03)",
    cardBorder: "rgba(16,185,129,0.1)",
    textPrimary: "#ffffff",
    textSecondary: "rgba(255,255,255,0.75)",
    textMuted: "rgba(255,255,255,0.45)",
    gradientFrom: "#34D399",
    gradientTo: "#10B981",
    glowColor: "rgba(16,185,129,0.1)",
    badgeBg: "rgba(16,185,129,0.06)",
    badgeText: "#10B981",
    heroGradientFrom: "#6EE7B7",
    heroGradientTo: "#10B981",
    heroGradientAccent: "#059669",
    heroTagline: "Expert Gadget Repair & Support",
    heroSubtitle: "Professional repair services for smartphones, tablets, laptops, and consumer electronics — backed by genuine parts, skilled technicians, and a commitment to quality.",
    whatsappGradient: "linear-gradient(180deg,#6EE7B7 0%,#10B981 100%)",
    ctaButtonBg: "#10B981",
    ctaButtonText: "#000000",
    formBg: "rgba(16,185,129,0.02)",
    formBorder: "rgba(16,185,129,0.1)",
    logoBoxBg: "#10B981",
    logoBoxText: "#ffffff",
    supportCardAccent: "#10B981",
    complaintCardAccent: "#EF4444",
    description: "Professional gadget and consumer electronics repair services — smartphones, tablets, laptops, and more, with genuine parts and reliable turnaround times.",
   },
 };

 const GENERIC_THEME: TenantVisualTheme = {
  ...TENANT_THEMES.duuka,
  name: "Service Portal",
  heroTagline: "Your Service Portal",
  heroSubtitle: "A customised platform for managing service requests, jobs, clients, quotations, invoices, receipts, and operational reports.",
  description: "Your custom ICT service operations platform — managing service requests, jobs, clients, quotations, invoices, receipts, and operational reports.",
};

 export function getTenantTheme(orgSlug: string | null): TenantVisualTheme {
   if (orgSlug && TENANT_THEMES[orgSlug]) {
     return TENANT_THEMES[orgSlug];
   }
   return GENERIC_THEME;
 }

 export function getTenantThemeByOrgId(orgId: string | null): TenantVisualTheme {
   if (!orgId) return GENERIC_THEME;
   if (orgId === "org_tiis_01") return TENANT_THEMES.techserve;
   if (orgId === "org_nangs_01") return TENANT_THEMES["nangs-gadgets"];
   return GENERIC_THEME;
 }

export function getThemeCssVars(orgSlug: string | null, orgPrimaryColor?: string | null): Record<string, string> {
  const base = getTenantTheme(orgSlug);
  const accent = orgPrimaryColor ?? base.accentColor;

  // Compute rgba components for alpha-based colors
  const hex = accent.replace('#', '');
  const r = parseInt(hex.substring(0,2), 16);
  const g = parseInt(hex.substring(2,4), 16);
  const b = parseInt(hex.substring(4,6), 16);

  return {
    '--page-bg': base.bgColor,
    '--ink': base.textPrimary,
    '--ink-muted': base.textMuted,
    '--panel': base.cardBg,
    '--panel-strong': base.cardBg,
    '--line': base.cardBorder,
    '--brand': accent,
    '--brand-deep': accent,
    '--accent': accent,
    '--accent-fg': accent,
    '--accent-muted': `rgba(${r},${g},${b},0.10)`,
    '--accent-border': `rgba(${r},${g},${b},0.30)`,
    '--sidebar-bg': base.cardBg,
  };
}