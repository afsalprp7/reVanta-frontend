/**
 * The background behind every admin page: deep green with glowing lights.
 * (The big logo picture is added only on the login page.)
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
    </div>
  );
}
