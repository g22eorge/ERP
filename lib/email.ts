import { Resend } from "resend";

const DEFAULT_FROM = "Service Portal <noreply@app.eagleinfosolutions.com>";

async function send(to: string, subject: string, html: string, from?: string) {
  if (!process.env.RESEND_API_KEY) {
    return;
  }
  try {
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({ from: from ?? DEFAULT_FROM, to, subject, html });
  } catch (err) {
    console.error("[email] send failed", err);
  }
}

type OrgBranding = {
  name: string;
  primaryColor?: string | null;
  logoUrl?: string | null;
};

function getAccentColor(color: string | null | undefined): string {
  return color && color.trim() ? color.trim() : "#4F8EF7";
}

function base(body: string, branding: OrgBranding) {
  const accent = getAccentColor(branding.primaryColor);
  const logoSection = branding.logoUrl
    ? `<img src="${branding.logoUrl}" alt="${branding.name}" style="height:40px;object-fit:contain;margin-bottom:8px" />`
    : `<span style="font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:${accent}">${branding.name}</span>`;
  return `
  <div style="font-family:sans-serif;max-width:520px;margin:0 auto;padding:32px 24px;background:#0a1628;color:#e5e5e5;border-radius:12px">
    <div style="margin-bottom:24px;text-align:center">${logoSection}</div>
    ${body}
    <div style="margin-top:32px;border-top:1px solid #2a2a2a;padding-top:16px">
      <p style="font-size:11px;color:#555;margin:0">You're receiving this because you have an account on ${branding.name}.</p>
    </div>
  </div>
`;
}

export async function sendWelcomeEmail(to: string, name: string, orgName: string, branding?: OrgBranding) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const brand = branding ?? { name: orgName };
  const accent = getAccentColor(brand.primaryColor);
  await send(to, `Welcome to ${brand.name} — ${orgName}`, base(`
    <h2 style="font-size:20px;font-weight:700;color:#fff;margin:0 0 8px">Welcome, ${name}!</h2>
    <p style="color:#aaa;line-height:1.6;margin:0 0 24px">Your workspace <strong style="color:#fff">${orgName}</strong> is live. You're on a free 14-day trial — no credit card needed.</p>
    <a href="${appUrl}/dashboard" style="display:inline-block;background:${accent};color:#000;font-weight:700;font-size:14px;padding:12px 24px;border-radius:8px;text-decoration:none">Open your workspace →</a>
  `, brand));
}

export async function sendTrialExpiryWarning(to: string, name: string, orgName: string, daysLeft: number, branding?: OrgBranding) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const brand = branding ?? { name: orgName };
  const accent = getAccentColor(brand.primaryColor);
  await send(to, `Your trial ends in ${daysLeft} day${daysLeft !== 1 ? "s" : ""} — ${orgName}`, base(`
    <h2 style="font-size:20px;font-weight:700;color:#fff;margin:0 0 8px">Trial ending soon</h2>
    <p style="color:#aaa;line-height:1.6;margin:0 0 24px">Your free trial for <strong style="color:#fff">${orgName}</strong> ends in <strong style="color:${accent}">${daysLeft} day${daysLeft !== 1 ? "s" : ""}</strong>. Upgrade to keep your data and continue managing repairs.</p>
    <a href="${appUrl}/settings/billing" style="display:inline-block;background:${accent};color:#000;font-weight:700;font-size:14px;padding:12px 24px;border-radius:8px;text-decoration:none">Upgrade now →</a>
  `, brand));
}

export async function sendPaymentConfirmation(to: string, name: string, orgName: string, plan: string, amount: number, branding?: OrgBranding) {
  const brand = branding ?? { name: orgName };
  const accent = getAccentColor(brand.primaryColor);
  await send(to, `Payment confirmed — ${orgName}`, base(`
    <h2 style="font-size:20px;font-weight:700;color:#fff;margin:0 0 8px">Payment confirmed ✓</h2>
    <p style="color:#aaa;line-height:1.6;margin:0 0 24px">Thank you, ${name}. Your <strong style="color:#fff">${plan}</strong> subscription for <strong style="color:#fff">${orgName}</strong> is active.</p>
    <div style="background:#1a1a1a;border-radius:8px;padding:16px;margin-bottom:24px">
      <p style="margin:0;font-size:13px;color:#aaa">Amount charged</p>
      <p style="margin:4px 0 0;font-size:24px;font-weight:700;color:${accent}">UGX ${amount.toLocaleString()}</p>
    </div>
    <p style="color:#555;font-size:12px;margin:0">You will be billed monthly. Cancel anytime from Settings → Billing.</p>
  `, brand));
}

export async function sendPaymentFailedAlert(to: string, name: string, orgName: string, branding?: OrgBranding) {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const brand = branding ?? { name: orgName };
  const accent = getAccentColor(brand.primaryColor);
  await send(to, `Action required: payment failed — ${orgName}`, base(`
    <h2 style="font-size:20px;font-weight:700;color:#e55;margin:0 0 8px">Payment failed</h2>
    <p style="color:#aaa;line-height:1.6;margin:0 0 24px">We couldn't process your payment for <strong style="color:#fff">${orgName}</strong>. Please update your payment method to avoid losing access.</p>
    <a href="${appUrl}/settings/billing" style="display:inline-block;background:${accent};color:#000;font-weight:700;font-size:14px;padding:12px 24px;border-radius:8px;text-decoration:none">Update payment →</a>
  `, brand));
}
