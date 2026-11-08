import { getContent } from '@/lib/data';
import PricesEditor from '@/components/admin/PricesEditor';

export default async function PricesPage() {
  const [ua, en] = await Promise.all([getContent('ua'), getContent('en')]);
  return <PricesEditor initial={{ ua: ua.formats, en: en.formats, fallback: { ua: ua.priceOnRequest, en: en.priceOnRequest } }} />;
}
