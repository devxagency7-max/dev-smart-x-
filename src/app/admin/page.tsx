import { requireAdminPage } from "@/lib/admin-auth";
import AdminDashboard from "./_components/AdminDashboard";

/**
 * Server entry point for the console.
 *
 * The session cookie is verified here — in the component tree, not just in
 * `proxy.ts` — because the proxy only performs an optimistic cookie-presence
 * check. Anyone without a valid cookie carrying the `admin` claim is redirected
 * before the dashboard renders.
 */
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await requireAdminPage();
  return <AdminDashboard adminEmail={session.email} />;
}
