import Image from "next/image";
import { Link } from "@/i18n/navigation";
import mark from "@/assets/brand/logo-mark.png";
import wordmark from "@/assets/brand/logo-wordmark.png";
import { cn } from "@/lib/utils";

/** Header logo: icon + "ReVanta" wordmark, links home. */
export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex shrink-0 items-center gap-2 rounded-md", className)}>
      <Image src={mark} alt="" preload sizes="40px" className="size-9 sm:size-10" />
      {/* The wordmark's alt text is the link's accessible name. */}
      <Image src={wordmark} alt="Re-Vanta" preload sizes="140px" className="h-6 w-auto sm:h-7" />
    </Link>
  );
}
