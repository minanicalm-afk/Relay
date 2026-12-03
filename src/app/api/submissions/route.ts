import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { sendSubmissionEmails } from "@/lib/form-mail";
import {
  ACCESSORIES,
  AGES,
  CONDITIONS,
  DEVICE_CATEGORIES,
  type Accessory,
  type Age,
  type Condition,
  type DeviceCategory,
} from "@/lib/pricing";
import { isDemoMode, prisma } from "@/lib/prisma";
import { clientIp, rateLimit, tooMany } from "@/lib/rate-limit";
import { type StoredDeviceFile } from "@/lib/device-file-paths";
import { acceptDeviceFile, discardDeviceFiles, DeviceFileError } from "@/lib/device-files";
import { calculateCatalogOffer } from "@/lib/server-pricing";

const deviceSchema = z.object({
  deviceType: z.string().trim().min(1).max(120),
  brand: z.string().max(120).optional(),
  model: z.string().max(120).optional(),
  age: z.string().max(80).optional(),
  condition: z.string().max(80).optional(),
  accessories: z.array(z.string().max(80)).max(12).optional(),
  description: z.string().max(4000).optional(),
  offerAmount: z.number().int().nonnegative().optional(),
  pricingSource: z.string().max(40).optional(),
  matchedPrice: z.string().max(200).nullable().optional(),
  reference: z.string().max(80).optional(),
  photoNames: z.array(z.string().max(200)).max(8).optional(),
  photoFiles: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(200),
        path: z.string().trim().min(1).max(300),
      }),
    )
    .max(5)
    .optional(),
  receiptName: z.string().max(200).optional(),
  receiptFile: z
    .object({
      name: z.string().trim().min(1).max(200),
      path: z.string().trim().min(1).max(300),
    })
    .optional(),
});

const submissionSchema = z.object({
  type: z.enum(["CONTACT", "PICKUP", "DONATION", "PARTNERSHIP", "SELL", "EVENT"]),
  name: z.string().trim().min(1).max(120),
  email: z.string().email().max(200).optional().or(z.literal("")),
  phone: z.string().max(40).optional(),
  location: z.string().max(200).optional(),
  message: z.string().max(4000).optional(),
  details: z.record(z.string().max(80), z.unknown()).optional(),
  device: deviceSchema.optional(),
});

function asEnum<T extends string>(value: unknown, allowed: readonly { value: T }[]): T | null {
  if (typeof value !== "string") return null;
  return allowed.some((item) => item.value === value) ? (value as T) : null;
}

export async function POST(request: Request) {
  const allowed = await rateLimit(`submit:${clientIp(request)}`, 8, 60 * 60 * 1000);
  if (!allowed) return NextResponse.json(tooMany(), { status: 429 });
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > 64_000) return NextResponse.json({ error: "Submission is too large." }, { status: 413 });

  const body = await request.json().catch(() => null);
  const parsed = submissionSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
  }

  const data = parsed.data;
  if (data.details && JSON.stringify(data.details).length > 8000) {
    return NextResponse.json({ error: "Submission is too large." }, { status: 400 });
  }
  const email = data.email?.trim() ? data.email.trim().toLowerCase() : null;
  const session = await getSession();
  let customerId: string | undefined;
  if (session) {
    const account = await prisma.user.findUnique({
      where: { id: session.sub },
      select: { emailVerified: true, email: true },
    });
    if (account?.emailVerified && (!email || account.email.toLowerCase() === email)) {
      customerId = session.sub;
    }
  }

  let offerAmount: number | null = null;
  let pricingSource: string | null = null;
  let matchedPrice: string | null = null;
  if (data.type === "SELL" && data.details) {
    const category = asEnum<DeviceCategory>(data.details.category, DEVICE_CATEGORIES);
    const condition = asEnum<Condition>(data.details.condition, CONDITIONS);
    const age = asEnum<Age>(data.details.age, AGES);
    const brand = typeof data.details.brand === "string" ? data.details.brand.slice(0, 120) : "";
    if (category && condition && age && brand) {
      const accessories = Array.isArray(data.details.accessories)
        ? data.details.accessories.flatMap((item) => {
            const value = asEnum<Accessory>(item, ACCESSORIES);
            return value ? [value] : [];
          })
        : [];
      const model = typeof data.details.model === "string" ? data.details.model.slice(0, 120) : undefined;
      const priced = await calculateCatalogOffer({ category, brand, model, condition, age, accessories });
      offerAmount = priced.estimate;
      pricingSource = priced.catalogUsed ? "catalog" : "standard";
      matchedPrice = priced.matchedPriceLabel ?? null;
    }
  }

  const photoFiles: StoredDeviceFile[] = data.type === "SELL" ? (data.device?.photoFiles ?? []) : [];
  const receiptFile = data.type === "SELL" ? data.device?.receiptFile : undefined;
  const storedPaths = [...photoFiles.map((file) => file.path), ...(receiptFile ? [receiptFile.path] : [])];
  if (storedPaths.length > 0) {
    try {
      for (const file of photoFiles) await acceptDeviceFile(file.path, "photo");
      if (receiptFile) await acceptDeviceFile(receiptFile.path, "receipt");
    } catch (error) {
      await discardDeviceFiles(storedPaths);
      if (error instanceof DeviceFileError) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      console.error("Device file check failed", error instanceof Error ? error.message : "error");
      return NextResponse.json({ error: "Could not store the files." }, { status: 500 });
    }
  }

  let submission: { id: string; publicToken: string };
  try {
    submission = await prisma.submission.create({
    data: {
      type: data.type,
      name: data.name.trim(),
      email,
      customerId,
      phone: data.phone?.trim() || null,
      location: data.location?.trim() || null,
      message: data.message?.trim() || null,
      details: data.details ? (data.details as Prisma.InputJsonValue) : undefined,
      devices: data.device
        ? {
            create: {
              deviceType: data.device.deviceType,
              brand: data.device.brand?.trim() || null,
              model: data.device.model?.trim() || null,
              age: data.device.age || null,
              condition: data.device.condition || null,
              accessories: data.device.accessories
                ? (data.device.accessories as Prisma.InputJsonValue)
                : undefined,
              description: data.device.description?.trim() || null,
              offerAmount,
              pricingSource,
              matchedPrice,
              reference: data.device.reference?.trim() || null,
              photoNames: data.device.photoNames
                ? (data.device.photoNames as Prisma.InputJsonValue)
                : undefined,
              photoFiles: photoFiles.length ? (photoFiles as Prisma.InputJsonValue) : undefined,
              receiptName: receiptFile?.name || data.device.receiptName?.trim() || null,
              receiptPath: receiptFile?.path || null,
            },
          }
        : undefined,
    },
    select: { id: true, publicToken: true },
  });
  } catch (error) {
    await discardDeviceFiles(storedPaths);
    console.error("Submission create failed", error instanceof Error ? error.message : "error");
    return NextResponse.json({ error: "Could not save the submission." }, { status: 500 });
  }

  try {
    await sendSubmissionEmails({
      type: data.type,
      name: data.name.trim(),
      email,
      phone: data.phone?.trim() || null,
      location: data.location?.trim() || null,
      message: data.message?.trim() || null,
      details: data.details ?? null,
      device: data.device
        ? {
            deviceType: data.device.deviceType,
            brand: data.device.brand,
            model: data.device.model,
            age: data.device.age,
            condition: data.device.condition,
            description: data.device.description,
            offerAmount,
            reference: data.device.reference,
          }
        : null,
    });
  } catch (error) {
    console.error("Form email failed:", error);
  }

  return NextResponse.json(
    { ok: true, id: submission.id, token: submission.publicToken, demo: isDemoMode },
    { status: 201 },
  );
}
