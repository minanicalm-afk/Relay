import { NextResponse } from "next/server";
import { verifyEmailToken } from "@/lib/email-verify";

export async function GET(request: Request) {
  const token = new URL(request.url).searchParams.get("token") ?? "";
  const ok = token ? await verifyEmailToken(token) : false;
  const destination = ok ? "/sign-in?verified=1" : "/sign-in?error=verify";
  return NextResponse.redirect(new URL(destination, request.url));
}
