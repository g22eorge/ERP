import type { Metadata, Viewport } from "next";
import { cookies, headers } from "next/headers";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next";
import { Inter } from "next/font/google";

import { ThemeProvider } from "@/components/layout/ThemeProvider";
import { prisma } from "@/lib/prisma";
import { getThemeCssVars } from "@/lib/tenant-theme";
import "./globals.css";

// Inter — industry standard for business SaaS dashboards (Stripe, Linear, Figma).
// Next.js serves it self-hosted with zero layout shift and full subsetting.
// Variable font covers all weights (100–900) in a single ~95 KB download.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  // Preload only the weights we actually use to keep the WOFF2 small
  weight: ["400", "500", "600", "700", "800", "900"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.NEXT_PUBLIC_APP_URL || "https://localhost:3000";
const ogImage = `${siteUrl}/opengraph-image`;

export async function generateMetadata(): Promise<Metadata> {
  const headersList = await headers();
  const orgName = headersList.get("x-org-name") ?? "Service Portal";
  const siteName = orgName;

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: orgName,
      template: `%s | ${orgName}`,
    },
    description: `A customised ICT service operations platform for ${orgName} — managing service requests, jobs, clients, and operations.`,
    alternates: { canonical: "/" },
    openGraph: {
      title: orgName,
      description: `A customised ICT service operations platform for ${orgName}.`,
      url: "/",
      siteName,
      type: "website",
      images: [{ url: ogImage, width: 512, height: 512, alt: orgName }],
    },
    twitter: {
      card: "summary_large_image",
      title: orgName,
      description: `A customised ICT service operations platform for ${orgName}.`,
      images: [ogImage],
    },
    icons: {
      icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
      apple: [{ url: "/apple-icon", type: "image/png" }],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" },
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Allow user scaling — required by WCAG 2.1 SC 1.4.4 and iOS accessibility
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const stored = cookieStore.get("theme")?.value as string | undefined;
  let initialTheme: "system" | "dark" | "light" = "dark";
  if (stored === "light") initialTheme = "light";
  else if (stored === "dark") initialTheme = "dark";

  const themeClass = stored === "light" ? "light" : "theme-blackgold";

   // Resolve tenant branding from the response headers set by the proxy.
   const headersList = await headers();
   const orgId = headersList.get("x-org-id");
   let orgForContext: { name: string; logoUrl?: string | null; primaryColor?: string | null; domain?: string | null; homepageUrl?: string | null } | null = null;
   let themeStyle: React.CSSProperties = {};
   if (orgId) {
     const org = await prisma.organization.findUnique({
       where: { id: orgId },
       select: { name: true, logoUrl: true, primaryColor: true, slug: true, domain: true, homepageUrl: true },
     });
     if (org) {
       orgForContext = { name: org.name, logoUrl: org.logoUrl ?? null, primaryColor: org.primaryColor ?? null, domain: org.domain ?? null, homepageUrl: org.homepageUrl ?? null };
       themeStyle = getThemeCssVars(org.slug, org.primaryColor ?? undefined);
     }
   }

  return (
     <html lang="en" className={`${inter.variable} h-full antialiased${themeClass ? " " + themeClass : ""}`} suppressHydrationWarning style={themeStyle}>
       <body className="min-h-full text-[var(--ink)]" style={{ background: "var(--page-bg)" }}>
         <ThemeProvider initialTheme={initialTheme} org={orgForContext}>
           {children}
           <Toaster richColors />
         </ThemeProvider>
         <Analytics />
       </body>
     </html>
   );
}
