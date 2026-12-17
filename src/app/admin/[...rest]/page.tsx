import { notFound } from "next/navigation";

// Any unknown /admin/... address shows the admin 404 page.
export const instant = false;

export default function AdminCatchAll() {
  notFound();
}
