import { Resend } from "resend";
import type { SubmissionType } from "@prisma/client";
import { submissionTypeLabels } from "./admin";
import { siteConfig } from "./config";

type DeviceMail = {
  deviceType: string;
  brand?: string | null;
  model?: string | null;
  age?: string | null;
  condition?: string | null;
  description?: string | null;
  offerAmount?: number | null;
  reference?: string | null;
};

export type SubmissionMail = {
  type: SubmissionType;
  name: string;
  email: string | null;
  phone: string | null;
  location: string | null;
  message: string | null;
  details?: Record<string, unknown> | null;
  device?: DeviceMail | null;
};

function detailLines(details: Record<string, unknown> | null | undefined): string[] {
  if (!details) return [];
  return Object.entries(details).flatMap(([key, value]) => {
    if (value == null || value === "") return [];
    const label = key.replace(/([A-Z])/g, " $1").replace(/^./, (char) => char.toUpperCase());
    const text = Array.isArray(value) ? value.join(", ") : typeof value === "object" ? JSON.stringify(value) : String(value);
    return [`${label}: ${text}`];
  });
}

function submissionText(input: SubmissionMail): string {
  const lines = [
    `Form: ${submissionTypeLabels[input.type]}`,
    `Name: ${input.name}`,
    `Email: ${input.email || "Not provided"}`,
    `Phone: ${input.phone || "Not provided"}`,
    `Location: ${input.location || "Not provided"}`,
    `Message: ${input.message || "Not provided"}`,
    ...detailLines(input.details),
  ];

  if (input.device) {
    lines.push(
      "",
      "Device",
      `Type: ${input.device.deviceType}`,
      `Brand: ${input.device.brand || "Not provided"}`,
      `Model: ${input.device.model || "Not provided"}`,
      `Age: ${input.device.age || "Not provided"}`,
      `Condition: ${input.device.condition || "Not provided"}`,
      `Offer: ${input.device.offerAmount != null ? `KSh ${input.device.offerAmount.toLocaleString("en-KE")}` : "Not calculated"}`,
      `Reference: ${input.device.reference || "Not provided"}`,
      `Notes: ${input.device.description || "Not provided"}`,
    );
  }

  return lines.join("\n");
}

export async function sendSubmissionEmails(input: SubmissionMail): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.error("RESEND_API_KEY is missing, so the form email was not sent.");
    return;
  }

  const resend = new Resend(apiKey);
  const from = process.env.RESEND_FROM || "Novacycle <onboarding@resend.dev>";
  const admin = process.env.ADMIN_NOTIFY_EMAIL || siteConfig.email;
  const summary = submissionText(input);
  const label = submissionTypeLabels[input.type];

  const adminMail = await resend.emails.send({
    from,
    to: admin,
    replyTo: input.email || undefined,
    subject: `New ${label} form from ${input.name}`,
    text: `A form was submitted on the Novacycle website.\n\n${summary}`,
  });

  if (adminMail.error) {
    console.error("Admin form email failed:", adminMail.error.message);
  }

  if (!input.email) return;

  const confirmation = await resend.emails.send({
    from,
    to: input.email,
    subject: "Novacycle received your form",
    text: [
      `Hello ${input.name},`,
      "",
      `Thank you. We received your ${label.toLowerCase()} form and a member of the Novacycle team will follow up.`,
      "",
      "This is what you sent:",
      summary,
      "",
      `${siteConfig.legalName}`,
      siteConfig.phoneDisplay,
      siteConfig.email,
    ].join("\n"),
  });

  if (confirmation.error) {
    console.error("Confirmation email failed:", confirmation.error.message);
  }
}
