import { AdminHeader } from "@/components/admin/admin-header";
import { AdminRequired } from "@/components/admin/admin-required";
import { AdminWelcome } from "@/components/admin/admin-welcome";

/** Admin home. The real panel (shops, users, join requests) comes in later steps. */
export default function AdminHomePage() {
  return (
    <AdminRequired>
      <AdminHeader />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <AdminWelcome />
      </main>
    </AdminRequired>
  );
}
