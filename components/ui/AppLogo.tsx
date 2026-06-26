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
  const orgName = org?.name ?? "Techserve ICT Solutions";
  const logoUrl = org?.logoUrl ?? null;

  const box = Math.max(28, Math.round(height * 0.8));

  if (logoUrl) {
    return (
      <span className={`inline-flex items-center gap-2 ${className}`} aria-label={alt}>
        <img
          src={logoUrl}
          alt={alt}
          style={{ width: box, height: box, objectFit: "contain" }}
          className="shrink-0"
        />
        <span className="leading-none">
          <span className="block text-sm font-bold text-current">{orgName}</span>
        </span>
      </span>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2 ${className}`} aria-label={alt}>
      <span
        className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#4F8EF7] font-black text-white"
        style={{ width: box, height: box, fontSize: Math.max(11, Math.round(box * 0.34)) }}
      >
        {orgName.charAt(0).toUpperCase()}
      </span>
      <span className="leading-none">
        <span className="block text-sm font-bold text-current">{orgName}</span>
        <span className="block text-[12px] font-medium text-current opacity-55">Service Desk</span>
      </span>
    </span>
  );
}

export function AppLogo(props: Props) {
  return <NeutralLogo {...props} />;
}

export function AppLogoDark(props: Props) {
  return <NeutralLogo {...props} />;
}
