// Default site texts. The UA/EN design texts come word for word from
// design/design-final.dc.html (extracted into design-texts.json).
// EXTRA holds the few new UI strings the real site needs that the design
// did not have (errors, empty states, SEO). Everything here is editable in /admin.
import design from './design-texts.json' with { type: 'json' };

export type Lang = 'ua' | 'en';
export const LANGS: Lang[] = ['ua', 'en'];

type DesignTexts = typeof design.ua;

const EXTRA = {
  ua: {
    reviewsTitle: 'Відгуки',
    reviewAsk: 'Вже займаєшся зі мною? Поділися враженнями!',
    reviewCta: 'Залишити відгук',
    reviewFormTitle: 'Твій відгук',
    reviewName: 'Ім’я',
    reviewText: 'Відгук',
    reviewRating: 'Твоя оцінка',
    ratingLabel: '{n} з 5',
    reviewsSummary: 'Середня оцінка {avg} з 5 · оцінок: {count}',
    errRating: 'Будь ласка, обери кількість зірок.',
    reviewPhoto: 'Твоє фото (необов’язково)',
    reviewPhotoAdd: 'Додати фото',
    reviewPhotoChange: 'Змінити фото',
    reviewPhotoRemove: 'Прибрати фото',
    reviewPhotoErr: 'Не вдалося прочитати це фото. Спробуй інше (JPG або PNG).',
    reviewConsent: 'Я погоджуюся, що моє ім’я, фото (якщо є) та відгук можуть бути показані на сайті.',
    reviewSend: 'Надіслати відгук',
    reviewThanks: 'Дякую за відгук! Він з’явиться на сайті після перевірки.',
    errReviewText: 'Будь ласка, напиши кілька слів.',
    errConsent: 'Будь ласка, підтверди згоду.',
    noSlots: 'Зараз немає вільних годин. Напиши мені в Telegram, і ми підберемо зручний час.',
    errName: 'Будь ласка, вкажи своє ім’я.',
    errEmail: 'Будь ласка, вкажи правильний email.',
    errSlot: 'Будь ласка, обери час.',
    errSlotTaken: 'Цей час щойно зайняли. Обери, будь ласка, інший.',
    errGeneric: 'Щось пішло не так. Спробуй ще раз або напиши мені в Telegram.',
    sending: 'Надсилаю…',
    closeLabel: 'Закрити',
    openImage: 'Відкрити фото на весь екран',
    skipLink: 'Перейти до змісту',
    langLabel: 'Мова',
    priceOnRequest: 'Ціна — у Telegram',
    contactEmail: '',
    meetLink: '',
    confirmSubject: 'Пробний урок заброньовано: {time}',
    confirmBody: 'Привіт, {name}!\n\nДякую за запис! Твій безкоштовний пробний урок (15–20 хв) заброньовано.\n\nКоли: {time} (за київським часом)\n{meet}\n\nЯкщо потрібно змінити час або є питання, просто відповідай на цей лист або напиши мені в Telegram: https://t.me/para_fluent\n\nДо зустрічі!\nВікторія, ParaFluent',
    confirmMeet: 'Посилання на урок у Google Meet: {link}',
    confirmNoMeet: 'Посилання на Google Meet я надішлю тобі перед уроком.',
    materialsTitle: 'Безкоштовні матеріали',
    materialsSub: 'Корисні матеріали від мене: завантажуй безкоштовно та практикуй англійську у своєму темпі.',
    materialsBtn: 'Завантажити безкоштовно',
    metaTitle: 'ParaFluent – англійська онлайн з Вікторією',
    metaDescription: 'Англійська онлайн для підлітків і дорослих, підготовка до НМТ, рівні A1–B2. Безкоштовний пробний урок 15–20 хв. Письмовий переклад EN↔UA, ES↔UA, EN↔ES.',
  },
  en: {
    reviewsTitle: 'Reviews',
    reviewAsk: 'Already learning with me? Share your experience!',
    reviewCta: 'Leave a review',
    reviewFormTitle: 'Your review',
    reviewName: 'Name',
    reviewText: 'Your review',
    reviewRating: 'Your rating',
    ratingLabel: '{n} out of 5',
    reviewsSummary: 'Average rating {avg} out of 5 · ratings: {count}',
    errRating: 'Please choose a star rating.',
    reviewPhoto: 'Your photo (optional)',
    reviewPhotoAdd: 'Add photo',
    reviewPhotoChange: 'Change photo',
    reviewPhotoRemove: 'Remove photo',
    reviewPhotoErr: 'Couldn’t read this photo. Please try another one (JPG or PNG).',
    reviewConsent: 'I agree that my name, photo (if any) and review may be shown on the site.',
    reviewSend: 'Send review',
    reviewThanks: 'Thank you for your review! It will appear on the site after a quick check.',
    errReviewText: 'Please write a few words.',
    errConsent: 'Please confirm your consent.',
    noSlots: 'There are no free times right now. Message me on Telegram and we’ll find a time that suits you.',
    errName: 'Please enter your name.',
    errEmail: 'Please enter a valid email.',
    errSlot: 'Please choose a time.',
    errSlotTaken: 'This time was just taken. Please choose another one.',
    errGeneric: 'Something went wrong. Please try again or message me on Telegram.',
    sending: 'Sending…',
    closeLabel: 'Close',
    openImage: 'Open the image full size',
    skipLink: 'Skip to content',
    langLabel: 'Language',
    priceOnRequest: 'Price on request via Telegram',
    contactEmail: '',
    meetLink: '',
    confirmSubject: 'Your trial lesson is booked: {time}',
    confirmBody: 'Hi {name}!\n\nThank you for booking! Your free trial lesson (15–20 min) is booked.\n\nWhen: {time} (Kyiv time)\n{meet}\n\nIf you need to change the time or have any questions, just reply to this email or message me on Telegram: https://t.me/para_fluent\n\nSee you soon!\nViktoriia, ParaFluent',
    confirmMeet: 'Google Meet link for the lesson: {link}',
    confirmNoMeet: 'I’ll send you the Google Meet link before the lesson.',
    materialsTitle: 'Free materials',
    materialsSub: 'Useful materials from me: download them for free and practise English at your own pace.',
    materialsBtn: 'Download for free',
    metaTitle: 'ParaFluent – English with Viktoriia',
    metaDescription: 'Online English lessons for teenagers and adults, NMT preparation, levels A1–B2. Free 15–20 min trial lesson. Written translation EN↔UA, ES↔UA, EN↔ES.',
  },
};

// Design keys that only made sense in the static preview (example days,
// "this is a preview" notes) or that now live in their own tables (shots → gallery).
const PREVIEW_ONLY = ['timeNote', 'previewNote', 'days', 'shots'] as const;
type PreviewOnly = (typeof PREVIEW_ONLY)[number];

export type Content = Omit<DesignTexts, PreviewOnly> & typeof EXTRA.ua;
export type ContentKey = keyof Content;

function build(lang: Lang): Content {
  const base: Record<string, unknown> = { ...design[lang] };
  for (const k of PREVIEW_ONLY) delete base[k];
  return { ...(base as Omit<DesignTexts, PreviewOnly>), ...EXTRA[lang] };
}

export const DEFAULTS: Record<Lang, Content> = { ua: build('ua'), en: build('en') };

/** Gallery seed: the three lesson boards with their design captions. */
export const DEFAULT_GALLERY = design.ua.shots.map((s, i) => ({
  url: '/' + s.src,
  caption_ua: s.cap,
  caption_en: design.en.shots[i]?.cap ?? '',
}));

export const DEFAULT_IMAGES = { avatar: '/avatar.jpg', hero: '/hero-nyc-sunset.jpg' } as const;
export type ImageKey = keyof typeof DEFAULT_IMAGES;

/** Arrays whose length the booking logic relies on: editable text, fixed count. */
export const FIXED_LENGTH: ContentKey[] = ['stepNames', 'oWho', 'oGoal', 'oLevel', 'oHard', 'oFmt', 'formats'];

/** How the admin "Texts" page groups the keys. Labels are [UA, EN]. */
export const SECTIONS: { id: string; label: [string, string]; keys: ContentKey[] }[] = [
  { id: 'hero', label: ['Головний екран', 'Hero'], keys: ['kicker', 'heroTitle', 'heroSub', 'ctaTrial', 'ctaTiktok', 'proof', 'photo'] },
  { id: 'menu', label: ['Меню', 'Menu'], keys: ['navAbout', 'navLessons', 'navTranslation', 'navContact'] },
  { id: 'about', label: ['Про мене', 'About me'], keys: ['aboutTitle', 'aboutParas', 'tags'] },
  { id: 'who', label: ['З ким я працюю', 'Who I work with'], keys: ['whoTitle', 'groups', 'levels'] },
  { id: 'formats', label: ['Формати занять', 'Lesson formats'], keys: ['formatsTitle', 'formats'] },
  { id: 'approach', label: ['Мій підхід', 'My approach'], keys: ['approachTitle', 'approachIntro', 'approachListTitle', 'approach', 'approachNeeds', 'goal'] },
  { id: 'gallery', label: ['Як виглядають уроки', 'Lesson gallery'], keys: ['insideTitle', 'insideSub', 'swipeHint'] },
  { id: 'materials', label: ['Безкоштовні матеріали', 'Free materials'], keys: ['materialsTitle', 'materialsSub', 'materialsBtn'] },
  { id: 'translation', label: ['Переклад', 'Translation'], keys: ['trTitle', 'trSub', 'trPrice', 'pairs'] },
  { id: 'steps', label: ['Як почати', 'How to start'], keys: ['stepsTitle', 'steps'] },
  { id: 'reviews', label: ['Відгуки', 'Reviews'], keys: ['reviewsTitle', 'reviewAsk', 'reviewCta', 'reviewFormTitle', 'reviewName', 'reviewText', 'reviewRating', 'ratingLabel', 'reviewsSummary', 'errRating', 'reviewPhoto', 'reviewPhotoAdd', 'reviewPhotoChange', 'reviewPhotoRemove', 'reviewPhotoErr', 'reviewConsent', 'reviewSend', 'reviewThanks', 'errReviewText', 'errConsent'] },
  { id: 'booking', label: ['Запис: анкета', 'Booking: form'], keys: ['bTitle', 'bSub', 'quickText', 'quickBtn', 'stepNames', 'fName', 'fEmail', 'fTg', 'qWho', 'oWho', 'qGoal', 'oGoal', 'qLevel', 'oLevel', 'qHard', 'oHard', 'qFmt', 'oFmt', 'unknownHint', 'next'] },
  { id: 'booking2', label: ['Запис: тест, час, готово', 'Booking: test, time, done'], keys: ['skip', 'testIntro', 'qWord', 'resultLabel', 'resultNote', 'skippedLevel', 'chooseTime', 'timeTitle', 'noSlots', 'back', 'confirm', 'sending', 'doneHi', 'doneTitleNoName', 'doneText1', 'doneText2', 'restart'] },
  { id: 'confirm', label: ['Лист учню після запису', 'Email to the student after booking'], keys: ['meetLink', 'confirmSubject', 'confirmBody', 'confirmMeet', 'confirmNoMeet'] },
  { id: 'errors', label: ['Повідомлення про помилки', 'Error messages'], keys: ['errName', 'errEmail', 'errSlot', 'errSlotTaken', 'errGeneric'] },
  { id: 'contact', label: ['Контакт і кнопка Telegram', 'Contact & Telegram button'], keys: ['contactTitle', 'contactSub', 'contactEmail', 'fabText', 'fabLabel'] },
  { id: 'footer', label: ['Футер', 'Footer'], keys: ['footerName', 'footerTag'] },
  { id: 'seo', label: ['Google (SEO)', 'Google (SEO)'], keys: ['metaTitle', 'metaDescription'] },
  { id: 'a11y', label: ['Підписи для екранних читачів', 'Screen-reader labels'], keys: ['carouselLabel', 'prevLabel', 'nextLabel', 'bStepsLabel', 'closeLabel', 'openImage', 'skipLink', 'langLabel'] },
];

export const EDITABLE_KEYS = new Set<string>(SECTIONS.flatMap((s) => s.keys).concat(['priceOnRequest']));

/** Page sections Viktoriia can switch off in /admin → "Розділи сайту". */
export const SECTION_IDS = ['about', 'lessons', 'gallery', 'materials', 'translation', 'steps', 'reviews', 'booking', 'contact'] as const;
export type SectionId = (typeof SECTION_IDS)[number];

export function isLang(v: unknown): v is Lang {
  return v === 'ua' || v === 'en';
}
