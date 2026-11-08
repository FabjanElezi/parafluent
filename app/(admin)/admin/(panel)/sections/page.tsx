import { getHiddenSections } from '@/lib/data';
import { SECTION_IDS } from '@/lib/content';
import SectionsEditor from '@/components/admin/SectionsEditor';

export default async function SectionsPage() {
  const hidden = await getHiddenSections();
  return <SectionsEditor ids={[...SECTION_IDS]} initialHidden={[...hidden]} />;
}
