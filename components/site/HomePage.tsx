import type { Metadata } from 'next';
import { getApprovedReviews, getContent, getGallery, getImages } from '@/lib/data';
import type { Content, Lang } from '@/lib/content';
import { LINKS, SITE_URL } from '@/lib/site';
import Header from './Header';
import Hero from './Hero';
import About from './About';
import LessonsCarousel from './LessonsCarousel';
import Gallery from './Gallery';
import Translation from './Translation';
import Steps from './Steps';
import Reviews from './Reviews';
import Booking from './Booking';
import { Contact, Footer, TelegramFab } from './Contact';

export async function homeMetadata(lang: Lang): Promise<Metadata> {
  const t = await getContent(lang);
  const url = SITE_URL + (lang === 'en' ? '/en' : '');
  return {
    title: t.metaTitle,
    description: t.metaDescription,
    alternates: {
      canonical: url,
      languages: { uk: SITE_URL + '/', en: SITE_URL + '/en', 'x-default': SITE_URL + '/' },
    },
    openGraph: {
      type: 'website',
      url,
      siteName: 'ParaFluent',
      title: t.metaTitle,
      description: t.metaDescription,
      locale: lang === 'en' ? 'en_GB' : 'uk_UA',
      alternateLocale: lang === 'en' ? ['uk_UA'] : ['en_GB'],
      images: [{ url: SITE_URL + '/opengraph-image', width: 1200, height: 630, alt: t.metaTitle }],
    },
    twitter: { card: 'summary_large_image', title: t.metaTitle, description: t.metaDescription, images: [SITE_URL + '/opengraph-image'] },
    robots: { index: true, follow: true },
  };
}

function jsonLd(t: Content, lang: Lang, avatar: string) {
  const url = SITE_URL + (lang === 'en' ? '/en' : '/');
  const image = avatar.startsWith('http') ? avatar : SITE_URL + avatar;
  const person = {
    '@type': 'Person',
    '@id': SITE_URL + '/#viktoriia',
    name: lang === 'en' ? 'Viktoriia' : 'Вікторія',
    jobTitle: lang === 'en' ? 'English teacher and translator' : 'Викладачка англійської та перекладачка',
    url,
    image,
    knowsLanguage: ['uk', 'en', 'es'],
    sameAs: [LINKS.telegram, LINKS.instagram, LINKS.tiktok],
  };
  return {
    '@context': 'https://schema.org',
    '@graph': [
      person,
      {
        '@type': 'Service',
        '@id': SITE_URL + '/#lessons',
        serviceType: lang === 'en' ? 'Online English lessons' : 'Англійська онлайн',
        name: t.kicker,
        description: t.heroSub,
        provider: { '@id': SITE_URL + '/#viktoriia' },
        areaServed: 'Worldwide',
        availableChannel: { '@type': 'ServiceChannel', serviceUrl: url + '#trial' },
        offers: { '@type': 'Offer', name: t.ctaTrial, price: '0', priceCurrency: 'UAH' },
      },
      {
        '@type': 'Service',
        '@id': SITE_URL + '/#translation',
        serviceType: lang === 'en' ? 'Translation' : 'Переклад',
        name: t.trTitle,
        description: t.trSub,
        provider: { '@id': SITE_URL + '/#viktoriia' },
        areaServed: 'Worldwide',
        availableLanguage: ['uk', 'en', 'es'],
      },
    ],
  };
}

export default async function HomePage({ lang }: { lang: Lang }) {
  const [t, images, gallery, reviews] = await Promise.all([
    getContent(lang), getImages(), getGallery(), getApprovedReviews(lang),
  ]);
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:font-bold">
        {t.skipLink}
      </a>
      <Header t={t} lang={lang} avatar={images.avatar} />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero t={t} avatar={images.avatar} hero={images.hero} />
        <About t={t} />
        <LessonsCarousel t={t} />
        <Gallery t={t} lang={lang} items={gallery} />
        <Translation t={t} />
        <Steps t={t} />
        <Reviews t={t} reviews={reviews} />
        <Booking t={t} lang={lang} />
        <Contact t={t} />
      </main>
      <Footer t={t} />
      <TelegramFab t={t} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(t, lang, images.avatar)).replace(/</g, '\\u003c') }} />
    </>
  );
}
