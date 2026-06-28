"use client";

import Link from "next/link";
import { OrgModule, Role } from "@prisma/client";
import { usePathname } from "next/navigation";

type NavItem = {
  href: string;
  label: string;
  icon: "home" | "ticket" | "client" | "subscription" | "quote" | "invoice" | "receipt" | "reports" | "settings" | "key" | "inventory" | "complaints" | "field" | "pos" | "sales" | "targets" | "ai" | "purchase-orders";
   roles: "all" | readonly Role[];
   module?: OrgModule;
   };

   const NAV: readonly NavItem[] = [
     { href: "/dashboard", label: "Dashboard", icon: "home", roles: "all" },
     { href: "/tickets", label: "Tickets", icon: "ticket", roles: "all", module: OrgModule.JOBS },
     { href: "/clients", label: "Clients", icon: "client", roles: "all" },
     { href: "/subscriptions", label: "Subscriptions", icon: "subscription", roles: "all", module: OrgModule.SUBSCRIPTIONS },
     { href: "/documents/quotations", label: "Quotations", icon: "quote", roles: "all", module: OrgModule.INVOICING },
     { href: "/documents/invoices", label: "Invoices", icon: "invoice", roles: "all", module: OrgModule.INVOICING },
     { href: "/documents/receipts", label: "Receipts", icon: "receipt", roles: "all", module: OrgModule.INVOICING },
     { href: "/reports-dashboard", label: "Reports", icon: "reports", roles: [Role.ADMIN, Role.MANAGER, Role.OPS, Role.FINANCE], module: OrgModule.REPORTS },
     { href: "/settings", label: "Settings", icon: "settings", roles: "all" },
     { href: "/inventory", label: "Inventory", icon: "inventory", roles: ["ADMIN","OPS","TECHNICIAN_INTERNAL","MANAGER"], module: OrgModule.INVENTORY },
     { href: "/inventory/purchase-orders", label: "Purchase Orders", icon: "purchase-orders", roles: ["ADMIN","MANAGER","TECH_MANAGER","OPS"], module: OrgModule.PURCHASE_ORDERS },
     { href: "/complaints", label: "Complaints", icon: "complaints", roles: ["ADMIN","MANAGER","TECH_MANAGER","OPS"], module: OrgModule.COMPLAINTS },
     { href: "/field", label: "Field Visits", icon: "field", roles: "all", module: OrgModule.FIELD },
     { href: "/pos", label: "Point of Sale", icon: "pos", roles: ["ADMIN","OPS","FRONT_DESK","MANAGER"], module: OrgModule.POS },
     { href: "/sales", label: "Sales & Leads", icon: "sales", roles: "all", module: OrgModule.SALES },
     { href: "/targets", label: "Targets", icon: "targets", roles: ["ADMIN","MANAGER","OPS"], module: OrgModule.TARGETS },
     { href: "/ai-insights", label: "AI Insights", icon: "ai", roles: ["ADMIN","MANAGER","OPS","FINANCE"], module: OrgModule.REPORTS },
   ];

const ROLE_ORDER: Partial<Record<Role, readonly string[]>> = {
  ADMIN: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/documents/receipts", "/reports-dashboard", "/inventory", "/inventory/purchase-orders", "/complaints", "/field", "/pos", "/sales", "/targets", "/ai-insights", "/settings"],
  MANAGER: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/documents/receipts", "/reports-dashboard", "/inventory", "/inventory/purchase-orders", "/complaints", "/field", "/pos", "/sales", "/targets", "/ai-insights", "/settings"],
  OPS: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/documents/receipts", "/reports-dashboard", "/inventory", "/inventory/purchase-orders", "/complaints", "/field", "/pos", "/sales", "/targets", "/ai-insights", "/settings"],
  FINANCE: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/documents/receipts", "/reports-dashboard", "/inventory", "/inventory/purchase-orders", "/complaints", "/field", "/pos", "/sales", "/targets", "/ai-insights", "/settings"],
  SALES: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/receipts", "/inventory", "/inventory/purchase-orders", "/complaints", "/field", "/pos", "/sales", "/targets", "/ai-insights", "/settings"],
  FRONT_DESK: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/receipts", "/inventory", "/inventory/purchase-orders", "/complaints", "/field", "/pos", "/sales", "/targets", "/ai-insights", "/settings"],
  TECHNICIAN_INTERNAL: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/inventory", "/inventory/purchase-orders", "/complaints", "/field", "/pos", "/sales", "/targets", "/ai-insights", "/settings"],
  TECHNICIAN_EXTERNAL: ["/dashboard", "/tickets", "/documents/quotations", "/inventory", "/inventory/purchase-orders", "/complaints", "/field", "/pos", "/sales", "/targets", "/ai-insights", "/settings"],
  TECH_MANAGER: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/inventory", "/inventory/purchase-orders", "/complaints", "/field", "/pos", "/sales", "/targets", "/ai-insights", "/settings"],
  INTAKE: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/inventory", "/inventory/purchase-orders", "/complaints", "/field", "/pos", "/sales", "/targets", "/ai-insights", "/settings"],
  SALES_MANAGER: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/documents/receipts", "/inventory", "/inventory/purchase-orders", "/complaints", "/field", "/pos", "/sales", "/targets", "/ai-insights", "/settings"],
  SALES_CORPORATE: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/inventory", "/inventory/purchase-orders", "/complaints", "/field", "/pos", "/sales", "/targets", "/ai-insights", "/settings"],
  SALES_RETAIL: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/receipts", "/inventory", "/inventory/purchase-orders", "/complaints", "/field", "/pos", "/sales", "/targets", "/ai-insights", "/settings"],
  SALES_POS: ["/dashboard", "/tickets", "/inventory", "/inventory/purchase-orders", "/complaints", "/field", "/pos", "/sales", "/targets", "/ai-insights", "/settings"],
  TECH_FIELD: ["/dashboard", "/tickets", "/inventory", "/inventory/purchase-orders", "/complaints", "/field", "/pos", "/sales", "/targets", "/ai-insights", "/settings"],
};

const VISIBILITY: Partial<Record<Role, readonly string[]>> = {
  TECHNICIAN_EXTERNAL: ["/dashboard", "/tickets", "/documents/quotations", "/settings"],
  TECH_FIELD: ["/dashboard", "/tickets", "/settings"],
  SALES_POS: ["/dashboard", "/tickets", "/settings"],
};

function isNavVisible(item: NavItem, role: Role, enabledModules?: Set<OrgModule>) {
  if (item.roles === "all") {
    const hidden = VISIBILITY[role];
    if (hidden && !hidden.includes(item.href)) return false;
  } else {
    if (!item.roles.includes(role)) return false;
  }
  if (item.module && enabledModules) {
    return enabledModules.has(item.module);
  }
  return true;
}

export function orderedNav(role: Role, enabledModules?: Set<OrgModule>): NavItem[] {
  const visible = NAV.filter((item) => isNavVisible(item, role, enabledModules));
  const order = ROLE_ORDER[role];
  if (!order) return visible;
  const ranking = new Map(order.map((href, i) => [href, i]));
  return [...visible].sort((a, b) => (ranking.get(a.href) ?? 99) - (ranking.get(b.href) ?? 99));
}

// ── Component ─────────────────────────────────────────────────────────────────────

interface AppSidebarProps {
  role: Role;
  permissions?: string[];
  isPlatformAdmin?: boolean;
  orgName?: string | null;
  orgId?: string | null;
  enabledModules?: Set<OrgModule>;
  badges?: Record<string, number | undefined>;
}

export function AppSidebar({ role, isPlatformAdmin, orgName, enabledModules }: AppSidebarProps) {
  const pathname = usePathname();
  const nav = orderedNav(role, enabledModules);

  const documentPaths = ["/documents/quotations", "/documents/invoices", "/documents/receipts"];
  const activeItem = nav.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));

  return (
    <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:flex-col bg-[var(--sidebar-bg)] border-r border-[var(--line)]">
      <Link
        href="/dashboard"
        className="flex items-center gap-3 border-b border-[var(--line)] px-5 py-4 transition-opacity hover:opacity-80"
      >
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent)] text-sm font-black text-black">
          TI
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-bold text-[var(--ink)]">{orgName ?? "Service Desk"}</span>
          <span className="block text-[12px] text-[var(--ink-muted)]">Service Desk</span>
        </span>
      </Link>

      <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto px-2.5 py-3">
        {nav.map((item) => {
          const isDoc = documentPaths.includes(item.href);
          const isActive =
            activeItem?.href === item.href ||
            (isDoc ? pathname.startsWith(item.href) : pathname === item.href || pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-2.5 rounded-lg px-3 py-[7px] text-[13px] font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]/50 focus-visible:ring-offset-1 ${
                isActive
                  ? "bg-[var(--accent-muted)] text-[var(--ink)]"
                  : "text-[var(--ink-muted)] hover:bg-[var(--panel-strong)] hover:text-[var(--ink)]"
              }`}
            >
              <span className="sidebar-nav-icon">
                <NavIcon icon={item.icon} />
              </span>
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}

function NavIcon({ icon }: { icon: NavItem["icon"] }) {
  switch (icon) {
    case "home":
      return (
        <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5" aria-hidden>
          <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
        </svg>
      );
    case "ticket":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 12h.01" />
        </svg>
      );
    case "client":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      );
    case "subscription":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0" /><path d="M12 6v6l4 2" />
        </svg>
      );
    case "quote":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" /><polyline points="14 2 14 8 20 8" /><path d="M12 18v-6" /><path d="M8 15l4 3 4-3" />
        </svg>
      );
    case "invoice":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M9 5H7a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2" /><path d="M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v0Z" /><path d="M19 9a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2" /><path d="M19 9a2 2 0 0 0-2-2h-2" /><path d="M15 13a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2" /><path d="M15 13a2 2 0 0 0-2-2h-2" /><path d="M15 17a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-2" /><path d="M15 17a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2v2a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2Z" /><path d="M3 12a9 9 0 0 1 15-6.5" /><path d="M3 12a9 9 0 0 0 15 6.5" />
        </svg>
      );
    case "receipt":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M4 4a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2a2 2 0 0 1 2-2h1.5" /><path d="M9 13h4.5" /><path d="M11 13.5a3.5 3.5 0 0 1 3.5-3.5c.39 0 .75.1 1.06.28" /><path d="M20 8H8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-1" /><path d="M18 18h-6" /><path d="M21 14.5a3.5 3.5 0 0 0-3.5-3.5c-.39 0-.75.1-1.06.28" /><path d="M14 13.5a5.5 5.5 0 0 1 5.5-5.5c.39 0 .75.1 1.06.28" />
        </svg>
      );
    case "reports":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M21 7H3a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h5.5" /><path d="M21 7V5a2 2 0 0 0-2-2h-5.5" /><path d="M10 17v-6l4 3" /><path d="M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0Z" />
        </svg>
      );
    case "settings":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.09a2 2 0 0 1-1-1.74v-.47a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
          <circle cx="12" cy="12" r="3" />
        </svg>
      );
    case "inventory":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
          <path d="M3.27 6.96 12 12.01l8.73-5.05" />
          <path d="M12 22.08V12" />
        </svg>
      );
    case "complaints":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </svg>
      );
    case "field":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M12 22s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z" />
          <path d="M12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
        </svg>
      );
    case "pos":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <path d="M3 6h18" />
          <path d="M16 10a4 4 0 0 1-8 0" />
        </svg>
      );
    case "sales":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
      );
    case "targets":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="2" />
        </svg>
      );
    case "purchase-orders":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
          <path d="M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2v0z" />
          <path d="M3 12a9 9 0 0 1 15-6.5" />
          <path d="M3 12a9 9 0 0 0 15 6.5" />
        </svg>
      );
    case "ai":
      return (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5" aria-hidden>
          <path d="M12 2a2 2 0 0 1 2 2c0 .74-.4 1.39-1 1.73V7h1a7 7 0 0 1 7 7h1a1 1 0 0 1 0 2h-1v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1H1a1 1 0 0 1 0-2h1a7 7 0 0 1 7-7h1V5.73c-.6-.34-1-.99-1-1.73a2 2 0 0 1 2-2z" />
          <path d="M8 12h.01M16 12h.01" />
        </svg>
      );
    default:
      return null;
  }
}

// ── Component ─────────────────────────────────────────────────────────────────────

interface AppSidebarProps {
  role: Role;
  permissions?: string[];
  isPlatformAdmin?: boolean;
  orgName?: string | null;
  orgId?: string | null;
  enabledModules?: Set<OrgModule>;
  badges?: Record<string, number | undefined>;
}

