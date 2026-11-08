import { getContent } from '@/lib/data';
import { DEFAULTS, FIXED_LENGTH, SECTIONS } from '@/lib/content';
import TextsEditor from '@/components/admin/TextsEditor';

export default async function TextsPage() {
  const [ua, en] = await Promise.all([getContent('ua'), getContent('en')]);
  type D = Parameters<typeof TextsEditor>[0]['ua'];
  return (
    <TextsEditor
      sections={SECTIONS.map((s) => ({ ...s, keys: s.keys as string[] }))}
      ua={ua as unknown as D}
      en={en as unknown as D}
      defaults={{ ua: DEFAULTS.ua as unknown as D, en: DEFAULTS.en as unknown as D }}
      fixed={FIXED_LENGTH as string[]}
    />
  );
}
