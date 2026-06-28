"use client";

import { useEffect, type ReactNode } from "react";
import { useTheme } from "@/components/layout/ThemeProvider";

type PageOverride = {
  layout?: string | null;
  content?: Record<string, unknown>;
};

interface PageRendererProps {
  orgName?: string | null;
  override?: PageOverride | null;
  children?: ReactNode;
}

export function PageRenderer({ orgName, override, children }: PageRendererProps) {
  const { org } = useTheme();

  const branding = org || (orgName ? { name: orgName } : null);

  const raw = (override?.content ?? {}) as any;
  const layout = override?.layout ?? "default";

  useEffect(() => {
    if (branding?.primaryColor) {
      const el = document.querySelector('meta[name="theme-color"]');
      if (el) el.setAttribute("content", String(branding.primaryColor));
    }
  }, [branding?.primaryColor]);

  if (layout === "minimal") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4">
        <div className="w-full max-w-md space-y-6">
          {raw?.title && <h1 className="text-3xl font-bold text-[var(--ink)]">{String(raw.title)}</h1>}
          {raw?.subtitle && <p className="text-[var(--ink-muted)]">{String(raw.subtitle)}</p>}
          <div id="page-children">{children}</div>
        </div>
      </div>
    );
  }

  // Default/custom layout
  const heroTitle = raw?.heroTitle;
  const heroSubtitle = raw?.heroSubtitle;
  const heroImage = raw?.heroImage;
  const features = Array.isArray(raw?.features) ? raw.features : [];
  const pageTitle = raw?.title;
  const pageSubtitle = raw?.subtitle;

  return (
    <div className="min-h-screen">
      {/* Page title (for login, etc.) */}
      {pageTitle && !heroTitle && (
        <section className="py-4 text-center">
          <h1 className="text-2xl font-bold text-[var(--ink)]">{String(pageTitle)}</h1>
          {pageSubtitle && <p className="text-[var(--ink-muted)]">{String(pageSubtitle)}</p>}
        </section>
      )}

      {/* Hero */}
      {heroTitle && (
        <section className="border-b border-[var(--line)] bg-[var(--panel-strong)] py-16 text-center">
          <div className="mx-auto max-w-3xl px-4">
            {branding?.logoUrl && (
              <img src={String(branding.logoUrl)} alt={String(branding.name)} className="mx-auto mb-4 h-16 w-auto" />
            )}
            <h1 className="mb-3 text-4xl font-bold text-[var(--ink)]">{String(heroTitle)}</h1>
            {heroSubtitle && <p className="mx-auto max-w-xl text-lg text-[var(--ink-muted)]">{String(heroSubtitle)}</p>}
            {heroImage && <img src={heroImage} alt="" className="mx-auto mt-6 max-h-64 w-auto rounded-lg" />}
          </div>
        </section>
      )}

      {/* Features */}
      {features.length > 0 && (
        <section className="py-16">
          <div className="mx-auto max-w-5xl px-4">
            <h2 className="mb-8 text-center text-2xl font-semibold text-[var(--ink)]">Features</h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((f: any, i: number) => (
                <div key={i} className="rounded-xl border border-[var(--line)] bg-[var(--panel)] p-5">
                  <h3 className="mb-2 font-semibold text-[var(--ink)]">{String(f.title)}</h3>
                  <p className="text-[var(--ink-muted)]">{String(f.description)}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Children */}
      <div id="page-children" className="mx-auto max-w-5xl px-4 py-8">
        {children}
      </div>
    </div>
  );
}
