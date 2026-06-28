"use client";

import { useContext } from "react";
import { ThemeContext } from "@/components/layout/ThemeProvider";

type Props = {
  height?: number;
  className?: string;
  priority?: boolean;
  alt?: string;
};

function NeutralLogo({ height = 40, className = "", alt = "Logo" }: Props) {
  const { org } = useContext(ThemeContext);
  const orgName = org?.name ?? "Service Portal";
  const logoUrl = org?.logoUrl ?? null;
  const homepageUrl = org?.homepageUrl ?? null;
  const domain = org?.domain ?? null;

  const box = Math.max(28, Math.round(height * 0.8));

  const accent = org?.primaryColor || "#4F8EF7";

  const content = (
    <span className={`inline-flex items-center gap-2 ${className}`} aria-label={alt}>
      {logoUrl ? (
        <img
          src={logoUrl}
          alt={alt}
          style={{ width: box, height: box, objectFit: "contain" }}
          className="shrink-0"
        />
      ) : (
        <span
          className="inline-flex shrink-0 items-center justify-center rounded-xl font-black text-white"
          style={{ width: box, height: box, fontSize: Math.max(11, Math.round(box * 0.34)), backgroundColor: accent }}
        >
          {orgName.charAt(0).toUpperCase()}
        </span>
      )}
      <span className="leading-none">
        <span className="block text-sm font-bold text-current">{orgName}</span>
      </span>
    </span>
  );

  // Prefer homepageUrl; fall back to domain; if neither, render without link
  const href = homepageUrl || (domain ? `https://${domain}` : null);
  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }

  return content;
}

export function AppLogo(props: Props) {
  return <NeutralLogo {...props} />;
}

export function AppLogoDark(props: Props) {
  return <NeutralLogo {...props} />;
}
