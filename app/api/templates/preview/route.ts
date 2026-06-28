import { NextRequest, NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { getDocumentBrandingSettings } from "@/lib/document-branding";
import { requireOrgSession } from "@/lib/org-context";
import { can } from "@/lib/permissions";
import {
  type DocKind,
  type TemplateKey,
  InvoiceTemplateComponent,
  JobCardTemplateComponent,
  QuotationTemplateComponent,
  ReceiptTemplateComponent,
} from "@/lib/pdf/templates";
import { prisma } from "@/lib/prisma";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function getLogoDataUri(orgId: string): Promise<string | undefined> {
  // Try to get org logo; if it's a data URL or absolute URL, return as is; else try to read from public.
  const org = await prisma.organization.findUnique({ where: { id: orgId }, select: { logoUrl: true } }).catch(() => null);
  if (!org?.logoUrl) return undefined;
  const logoUrl = org.logoUrl;
  if (logoUrl.startsWith("http") || logoUrl.startsWith("data:")) {
    return logoUrl;
  }
  try {
    // treat as relative path from public
    const cleanedPath = logoUrl.startsWith("/") ? logoUrl.slice(1) : logoUrl;
    const buf = await readFile(join(process.cwd(), "public", cleanedPath));
    return `data:image/png;base64,${buf.toString("base64")}`;
  } catch {
    return undefined;
  }
}

// Dummy sample data
const SAMPLE = {
  companyTagline: "Expert Device Repair & Support",
  companyAddressLine1: "Plot 42, Kampala Road",
  companyAddressLine2: "Kampala, Uganda",
  companyContacts: "+256 700 123 456",
  companyEmail: "info@eagleinfo.ug",
  companyWebsite: "www.eagleinfo.ug",

  documentNumber: "EIS 01/2025/0042",
  invoiceNumber: "INV-EIS-01/2025/0042",
  dateIssued: "29 May 2025",
  validUntil: "12 Jun 2025",
  repairId: "EI-2025-0042",
  preparedByName: "Alice Nakato",
  preparedByRole: "Operations",

  clientName: "James Ochieng",
  clientPhone: "+256 772 456 789",
  clientEmail: "j.ochieng@example.com",
  clientOrganization: "Ochieng & Associates",

  deviceType: "Android Phone",
  deviceLabel: "Samsung Galaxy S23 Ultra",
  serialOrImei: "359123450000001",
  accessories: "Charger | Back cover",
  physicalCondition: "Cracked screen corner; no other physical damage",
  customerIssue: "Phone fell and screen is cracked. Touch is unresponsive in top-right quadrant.",
  diagnosisSummary: "LCD + digitizer assembly damaged. Internal components intact.",
  scopeOfWork: "Replace LCD + digitizer assembly | Clean charging port | Software health check",
  partsNeeded: "Samsung Galaxy S23 Ultra AMOLED display assembly",
  technicianNotes: "Replacement screen sourced from authorised supplier. Calibration required post-fit.",
  repairCost: "UGX 480,000",
  vatApplicable: true,
  vatLabel: "VAT (18%)",
  vatAmount: "UGX 86,400",
  totalAmountPayable: "UGX 566,400",
  estimatedDuration: "2 – 3 business days",
  approvalStatus: "Approved",
  recommendation: "Proceed with repair",
  notes: "Client to be contacted via WhatsApp when device is ready for pickup.",
  status: "COMPLETED",
  currency: "UGX",
  // Templates with placeholder for company name
  termsTemplate: "Payment is due on collection.\nAll repairs carry a 30-day limited warranty on parts and labour.\n{{companyName}} is not liable for pre-existing software issues.",
  footerTemplate: "Thank you for trusting {{companyName}}. We value your business.",
  signatureCompanyLabelTemplate: "Authorised by {{companyName}}",
  signatureClientLabel: "Client Signature",
};

const SAMPLE_SALE = {
  saleNumber: "POS-2025-0018",
  status: "PAID",
  createdAt: new Date("2025-05-29T11:00:00Z"),
  currency: "UGX",
  branch: { name: "Main Branch" },
  client: { fullName: "Grace Apio", phone: "+256 701 987 654" },
  subtotal: 85000,
  discountAmount: 0,
  vatAmount: 15300,
  totalAmount: 100300,
  paidAmount: 100300,
  items: [
    { id: "1", description: "Screen Protector (Samsung S23)", quantity: 1, unitPrice: 35000, lineTotal: 35000 },
    { id: "2", description: "USB-C Fast Charger (65W)", quantity: 1, unitPrice: 50000, lineTotal: 50000 },
  ],
  payments: [
    { id: "p1", amount: 100300, method: "MOBILE_MONEY", reference: "MPS-2025-A1234", receivedAt: new Date("2025-05-29T11:05:00Z") },
  ],
};

export async function GET(req: NextRequest) {
  const { user, orgId } = await requireOrgSession();
  if (
    !can.viewFinancials(user) &&
    !can.manageUsers(user) &&
    !["ADMIN", "MANAGER", "OPS", "FRONT_DESK"].includes(user.role)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const key = (searchParams.get("key") ?? "").trim() as TemplateKey;
  const kind = (searchParams.get("kind") ?? "").trim().toUpperCase() as DocKind;

  const VALID_KINDS: DocKind[] = ["INVOICE", "QUOTATION", "JOB_CARD", "RECEIPT"];
  if (!key || !VALID_KINDS.includes(kind)) {
    return NextResponse.json({ error: "Missing or invalid key/kind" }, { status: 400 });
  }

  const branding = await getDocumentBrandingSettings(orgId);
  const orgRow = await prisma.organization.findUnique({ where: { id: orgId }, select: { name: true, baseCurrency: true } }).catch(() => null);
  const currency = orgRow?.baseCurrency ?? "UGX";
  const companyName = orgRow?.name ?? "Your Company";

  // Build fallback values using org name
  // (templates are embedded in SAMPLE with {{companyName}} placeholder)

  // Prepare company data
  const company = {
    companyName: branding.companyName || companyName,
    companyTagline: branding.documentTitle || SAMPLE.companyTagline,
    companyAddressLine1: branding.companyAddressLine1 || SAMPLE.companyAddressLine1,
    companyAddressLine2: branding.companyAddressLine2 || SAMPLE.companyAddressLine2,
    companyContacts: branding.companyContacts || SAMPLE.companyContacts,
    companyEmail: branding.companyEmail || SAMPLE.companyEmail,
    companyWebsite: branding.companyWebsite || SAMPLE.companyWebsite,
    termsText: branding.termsText || SAMPLE.termsTemplate.replace("{{companyName}}", companyName),
    footerText: branding.footerText || SAMPLE.footerTemplate.replace("{{companyName}}", companyName),
    signatureCompanyLabel: branding.signatureCompanyLabel || SAMPLE.signatureCompanyLabelTemplate.replace("{{companyName}}", companyName),
    signatureClientLabel: branding.signatureClientLabel || SAMPLE.signatureClientLabel,
  };

  const logoUrl = await getLogoDataUri(orgId);

  try {
    let element: any;
    let filename: string;

    const sharedRepairProps = {
      ...company,
      companyLogoUrl: logoUrl,
      // Invoice fields
      invoiceNumber: SAMPLE.invoiceNumber,
      // Quotation fields
      quotationNumber: SAMPLE.documentNumber,
      dateIssued: SAMPLE.dateIssued,
      validUntil: SAMPLE.validUntil,
      repairId: SAMPLE.repairId,
      documentNumber: SAMPLE.repairId,
      preparedByName: SAMPLE.preparedByName,
      preparedByRole: SAMPLE.preparedByRole,
      clientName: SAMPLE.clientName,
      clientPhone: SAMPLE.clientPhone,
      clientEmail: SAMPLE.clientEmail,
      clientOrganization: SAMPLE.clientOrganization,
      deviceType: SAMPLE.deviceType,
      deviceLabel: SAMPLE.deviceLabel,
      serialOrImei: SAMPLE.serialOrImei,
      accessories: SAMPLE.accessories,
      physicalCondition: SAMPLE.physicalCondition,
      customerIssue: SAMPLE.customerIssue,
      diagnosisSummary: SAMPLE.diagnosisSummary,
      scopeOfWork: SAMPLE.scopeOfWork,
      partsNeeded: SAMPLE.partsNeeded,
      technicianNotes: SAMPLE.technicianNotes,
      workDone: SAMPLE.scopeOfWork,
      partsReplaced: SAMPLE.partsNeeded,
      repairCost: SAMPLE.repairCost,
      vatApplicable: SAMPLE.vatApplicable,
      vatLabel: SAMPLE.vatLabel,
      vatAmount: SAMPLE.vatAmount,
      totalAmountPayable: SAMPLE.totalAmountPayable,
      subtotalValue: SAMPLE.repairCost,
      estimatedDuration: SAMPLE.estimatedDuration,
      approvalStatus: SAMPLE.approvalStatus,
      recommendation: SAMPLE.recommendation,
      notes: SAMPLE.notes,
      status: SAMPLE.status,
      isPaid: false,
      documentMode: "REPAIR",
      lineItems: undefined,
      currency,
    };

    if (kind === "INVOICE") {
      const Comp = InvoiceTemplateComponent(key);
      element = createElement(Comp as never, sharedRepairProps);
      filename = `preview-invoice-${key}.pdf`;
    } else if (kind === "QUOTATION") {
      const Comp = QuotationTemplateComponent(key);
      element = createElement(Comp as never, sharedRepairProps);
      filename = `preview-quotation-${key}.pdf`;
    } else if (kind === "JOB_CARD") {
      const Comp = JobCardTemplateComponent(key);
      element = createElement(Comp as never, sharedRepairProps);
      filename = `preview-job-card-${key}.pdf`;
    } else {
      // RECEIPT — use SaleReceiptDocument with dummy sale
      const Comp = ReceiptTemplateComponent(key) as never;
      const brandingForReceipt = {
        documentTitle: branding.documentTitle || "Receipt",
        companyName: company.companyName,
        companyContacts: company.companyContacts,
        companyEmail: company.companyEmail,
        companyWebsite: company.companyWebsite,
        companyAddressLine1: company.companyAddressLine1,
        companyAddressLine2: company.companyAddressLine2,
        companyLogoUrl: logoUrl ?? null,
        vatRatePercent: branding.vatRatePercent ?? 18,
        termsText: company.termsText,
        footerText: company.footerText,
        signatureCompanyLabel: company.signatureCompanyLabel,
        signatureClientLabel: company.signatureClientLabel,
      };
      element = createElement(Comp, {
        sale: SAMPLE_SALE,
        branding: brandingForReceipt,
      });
      filename = `preview-receipt-${key}.pdf`;
    }

    const pdf = await renderToBuffer(element as never);
    return new Response(new Blob([new Uint8Array(pdf)], { type: "application/pdf" }), {
      headers: {
        "content-type": "application/pdf",
        "content-disposition": `inline; filename="${filename}"`,
        "cache-control": "private, max-age=60",
      },
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    const stack = err instanceof Error ? err.stack : undefined;
    console.error("[template-preview]", msg, stack);
    return NextResponse.json(
      { error: "Failed to render preview", detail: msg },
      { status: 500 },
    );
  }
}
