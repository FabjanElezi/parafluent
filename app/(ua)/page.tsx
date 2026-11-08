import HomePage, { homeMetadata } from '@/components/site/HomePage';

export const generateMetadata = () => homeMetadata('ua');

export default function Page() {
  return <HomePage lang="ua" />;
}
