import { hasDb, query } from '@/lib/db';
import type { Material } from '@/lib/types';
import MaterialsEditor from '@/components/admin/MaterialsEditor';

export default async function MaterialsPage() {
  const rows = hasDb() ? await query<Material>('SELECT * FROM materials ORDER BY sort_order, id') : [];
  return <MaterialsEditor initial={rows.map((m) => ({ ...m, created_at: new Date(m.created_at).toISOString() }))} />;
}
