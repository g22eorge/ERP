"use client";

import Link from "next/link";
import { OrgModule, Role } from "@prisma/client";
import { usePathname } from "next/navigation";

type NavItem = {
  href: string;
  label: string;
  icon: "home" | "ticket" | "client" | "subscription" | "quote" | "invoice" | "receipt" | "reports" | "settings" | "key";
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
];

const ROLE_ORDER: Partial<Record<Role, readonly string[]>> = {
  ADMIN: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/documents/receipts", "/reports-dashboard", "/settings"],
  MANAGER: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/documents/receipts", "/reports-dashboard", "/settings"],
  OPS: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/documents/receipts", "/reports-dashboard", "/settings"],
  FINANCE: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/documents/receipts", "/reports-dashboard", "/settings"],
  SALES: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/receipts", "/settings"],
  FRONT_DESK: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/receipts", "/settings"],
  TECHNICIAN_INTERNAL: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/settings"],
  TECHNICIAN_EXTERNAL: ["/dashboard", "/tickets", "/documents/quotations", "/settings"],
  TECH_MANAGER: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/settings"],
  INTAKE: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/settings"],
  SALES_MANAGER: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/documents/receipts", "/settings"],
  SALES_CORPORATE: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/invoices", "/settings"],
  SALES_RETAIL: ["/dashboard", "/tickets", "/clients", "/subscriptions", "/documents/quotations", "/documents/receipts", "/settings"],
  SALES_POS: ["/dashboard", "/tickets", "/settings"],
  TECH_FIELD: ["/dashboard", "/tickets", "/settings"],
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

