import { headers } from "next/headers";
import { resolveTenant } from "@/lib/tenant";
import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function TwitterImage() {
  const headersList = await headers();
  const host = headersList.get("host");
  const org = host ? await resolveTenant(host) : null;
   const companyName = org?.name ?? "Service Portal";
  const primaryColor = org?.primaryColor ?? "#4F8EF7";

  const logoSrc = org?.logoUrl && (org.logoUrl.startsWith("http") || org.logoUrl.startsWith("data:")) ? org.logoUrl : null;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#0a1628",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          padding: 72,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(900px 450px at 18% 22%, rgba(79,142,247,0.18), transparent 55%), radial-gradient(720px 420px at 82% 70%, rgba(79,142,247,0.12), transparent 60%)",
          }}
        />

        <div
          style={{
            width: "100%",
            height: "100%",
            borderRadius: 40,
            border: "1px solid rgba(255,255,255,0.10)",
            background: "linear-gradient(180deg, rgba(15,31,58,0.92), rgba(10,22,40,0.86))",
            boxShadow: "0 40px 120px rgba(0,0,0,0.55)",
            display: "flex",
            padding: 64,
            justifyContent: "space-between",
            position: "relative",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              position: "absolute",
              right: -140,
              top: -120,
              width: 520,
              height: 520,
              borderRadius: 999,
              background: "radial-gradient(circle at 30% 30%, rgba(79,142,247,0.24), rgba(79,142,247,0.00) 65%)",
              filter: "blur(1px)",
            }}
          />

          <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 720 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              {logoSrc ? (
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 999,
                    background: "#fff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    overflow: "hidden",
                  }}
                >
                  <img src={logoSrc} width={72} height={72} style={{ objectFit: "contain" }} alt="" />
                </div>
              ) : (
                <div
                  style={{
                    width: 72,
                    height: 72,
                    borderRadius: 999,
                    background: primaryColor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 32,
                    fontWeight: 700,
                    color: "#fff",
                  }}
                >
                  {companyName.charAt(0).toUpperCase()}
                </div>
              )}
              <div style={{ display: "flex", flexDirection: "column" }}>
                <div style={{ color: "rgba(255,255,255,0.86)", fontSize: 14, letterSpacing: 4, fontWeight: 700 }}>
                  {companyName.toUpperCase()}
                </div>
                <div style={{ color: primaryColor, fontSize: 12, letterSpacing: 3, fontWeight: 700 }}>
                  BUSINESS OPERATIONS PLATFORM
                </div>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", color: "#fff", fontSize: 56, fontWeight: 800, lineHeight: 1.05 }}>
              <div>ICT Support &amp;</div>
              <div>Service Management</div>
            </div>

            <div style={{ color: "rgba(255,255,255,0.70)", fontSize: 18, lineHeight: 1.4 }}>
              Manage service requests, jobs, clients, quotations, invoices, and operational reports in one place.
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "flex-end", gap: 10 }}>
            <div
              style={{
                color: "rgba(255,255,255,0.72)",
                fontSize: 12,
                letterSpacing: 3,
                fontWeight: 700,
                padding: "10px 12px",
                borderRadius: 999,
                border: "1px solid rgba(255,255,255,0.12)",
                background: "rgba(0,0,0,0.35)",
              }}
            >
              {companyName}
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}
