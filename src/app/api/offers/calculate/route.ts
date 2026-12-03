import { NextResponse } from "next/server";
import { z } from "zod";
import {
  AGES,
  CONDITIONS,
  DEVICE_CATEGORIES,
  type Accessory,
  type Age,
  type Condition,
  type DeviceCategory,
} from "@/lib/pricing";
import { calculateCatalogOffer } from "@/lib/server-pricing";
import { clientIp, rateLimit, tooMany } from "@/lib/rate-limit";

const schema = z.object({
  category: z.string().max(40),
  brand: z.string().max(120),
  model: z.string().max(120).optional(),
  condition: z.string().max(40),
  age: z.string().max(40),
  accessories: z.array(z.string().max(40)).max(8).default([]),
});

export async function POST(request: Request) {
  const allowed = await rateLimit(`offer:${clientIp(request)}`, 30, 60 * 60 * 1000);
  if (!allowed) return NextResponse.json(tooMany(), { status: 429 });

  const body = await request.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid device details." }, { status: 400 });

  const data = parsed.data;
  const validCategory = DEVICE_CATEGORIES.some((item) => item.value === data.category);
  const validCondition = CONDITIONS.some((item) => item.value === data.condition);
  const validAge = AGES.some((item) => item.value === data.age);
  if (!validCategory || !validCondition || !validAge) {
    return NextResponse.json({ error: "Invalid device details." }, { status: 400 });
  }

  const result = await calculateCatalogOffer({
    category: data.category as DeviceCategory,
    brand: data.brand,
    model: data.model,
    condition: data.condition as Condition,
    age: data.age as Age,
    accessories: data.accessories as Accessory[],
  });

  return NextResponse.json(result);
}
