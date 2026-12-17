import Image from "next/image";
import logo from "@/assets/brand/logo-mark-large.png";

/**
 * The background behind every admin page: deep green, glowing lights and the logo.
 * Fixed to the screen, so it stays still when the page scrolls.
 * Decoration only: hidden from screen readers and can't be clicked.
 */
export function AdminBackground() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-linear-to-br from-[#06200d] via-[#123d18] to-[#24581f]">
      {/* Glowing lights in the brand colours */}
      <div className="absolute -top-40 -left-32 size-[34rem] rounded-full bg-[#7cb040] opacity-50 blur-[120px]" />
      <div className="absolute -right-32 -bottom-48 size-[38rem] rounded-full bg-[#a6d36b] opacity-30 blur-[120px]" />
      <div className="absolute top-1/4 right-[15%] size-80 rounded-full bg-[#fcf8eb] opacity-15 blur-[100px]" />

      {/* The logo: sharp (1024px file), large, in the centre */}
      <Image
        src={logo}
        alt=""
        sizes="(max-width: 768px) 130vw, 760px"
        preload
        className="absolute top-1/2 left-1/2 w-[min(130vw,760px)] max-w-none -translate-x-1/2 -translate-y-1/2 opacity-90"
      />
    </div>
  );
}
