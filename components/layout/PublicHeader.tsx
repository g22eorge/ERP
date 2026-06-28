import Link from "next/link";
import { AppLogoDark } from "@/components/ui/AppLogo";

export function PublicHeader() {
  return (
    <nav className="sticky top-0 z-40 border-b" style={{ borderColor: "var(--line)", backgroundColor: "var(--panel)", backdropFilter: "blur(12px)" }}>
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3.5">
        <div className="flex items-center gap-3">
          <AppLogoDark height={32} />
        </div>
        <div className="flex items-center gap-2">
          <Link href="/login" className="rounded-lg border px-4 py-2 text-xs font-semibold transition hover:opacity-80" style={{ borderColor: "var(--line)", backgroundColor: "rgba(255,255,255,0.05)", color: "var(--ink-muted)" }}>
            Staff Login
          </Link>
        </div>
      </div>
    </nav>
  );
}
