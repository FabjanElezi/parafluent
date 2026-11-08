import HomePage, { homeMetadata } from '@/components/site/HomePage';

export const generateMetadata = () => homeMetadata('en');

export default function Page() {
  return <HomePage lang="en" />;
}
