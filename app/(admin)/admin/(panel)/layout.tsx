import { requireAdminPage } from '@/lib/auth-server';
import AdminShell from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  await requireAdminPage(); // real server-side check of the signed cookie
  return <AdminShell>{children}</AdminShell>;
}
