import { notFound } from "next/navigation";

// Any unknown path under /en or /ml shows our translated not-found page.
// It always 404s, so there is no page shell to make "instant".
export const instant = false;

export default function CatchAll() {
  notFound();
}
