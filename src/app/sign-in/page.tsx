import type { Metadata } from "next";
import { SignInForm } from "@/components/auth/AuthForms";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string; verified?: string }>;
}) {
  const { next, error, verified } = await searchParams;
  return (
    <SignInForm
      nextPath={next}
      errorCode={error}
      notice={verified === "1" ? "Email confirmed. Sign in to see requests attached to this address." : undefined}
    />
  );
}
