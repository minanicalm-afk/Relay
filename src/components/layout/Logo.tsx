import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  light = false,
  compact = false,
  className,
  href = "/",
}: {
  light?: boolean;
  compact?: boolean;
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("group inline-flex items-center", className)}
    >
      <Image
        src={light ? "/brand/logo-on-dark.png" : "/brand/logo.png"}
        alt="Nova Cycle Technologies"
        width={725}
        height={217}
        priority={!light}
        className={cn("w-auto", compact ? "h-8" : "h-10 sm:h-11")}
        style={{ width: "auto" }}
      />
    </Link>
  );
}
