# ParaFluent

Website for **ParaFluent**, Viktoriia's online English lessons and translation.
Live at **https://parafluent.me**: Ukrainian at `/`, English at `/en`, admin panel at `/admin`.

Built with Next.js 16, TypeScript, Tailwind 4, Neon Postgres and Vercel Blob (all free tiers).

---

## For Viktoriia: how to use the admin panel

1. Open **https://parafluent.me/admin**.
2. Type your **email** and **password** (Fabjo gives them to you) and press **Увійти**.
3. You see big buttons. Pick what you want to do:
   - **Записи (Bookings):** everyone who booked a free trial lesson, newest first, with all their answers and test level.
     Press **Проведено ✓** after the lesson, or **Скасувати запис** if it won't happen (that time becomes free again).
   - **Вільний час (Free times):** add the days and hours when people can book a trial lesson (Kyiv time).
     You can repeat the same time every week. A booked time disappears from the site automatically.
   - **Відгуки (Reviews):** students can also write one themselves with the **«Залишити відгук»** button on the site.
     New ones show up here marked **«Новий з сайту · чекає»** (and you get an email). Only reviews with **«Показувати на сайті»** are shown.
     While there are none, the Reviews section is hidden on the site.
   - **Тексти (Texts):** change any text on the site. Ukrainian on the left, English on the right. Press **Зберегти**.
   - **Фото (Photos):** change your photo, the background photo, and the lesson gallery pictures.
   - **Матеріали (Free materials):** free PDFs people can download (checklists, phrases, exercises). Press **+ Новий матеріал**,
     choose the PDF, write a title and a short description, optionally add a cover picture, press **Зберегти**.
     You can see how many times each one was downloaded. Hide one with **Сховати з сайту**.
   - **Розділи сайту (Site sections):** switch whole parts of the page off or on (for example Translation). Nothing is deleted.
   - **Ціни (Prices):** write a price for each lesson format. Leave it empty to show "price on request via Telegram".
4. Changes appear on the site straight away (refresh the page). No need to call anyone.
5. The **UA | EN** button at the top switches the admin panel language.
6. Press **Вийти** when you are done on a shared computer.

---

## For developers

### Run it locally

```bash
npm install
cp .env.example .env.local      # then fill in the values
npm run db:migrate              # creates the tables (safe to run again)
npm run db:seed                 # adds the design texts + gallery (never overwrites edits)
npm run dev                     # http://localhost:3000
```

Without `DATABASE_URL` the public site still runs with the texts from the design (no bookings, no admin saves).

### Environment variables

| Name | What it is |
|---|---|
| `DATABASE_URL` | Neon Postgres connection string (pooled) |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob token, for photo uploads in the admin |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | The admin login |
| `AUTH_SECRET` | Long random string (32+ chars) that signs the admin cookie |
| `NEXT_PUBLIC_SITE_URL` | `https://parafluent.vercel.app`, later `https://parafluent.me` (no trailing slash) |
| `RESEND_API_KEY` / `BOOKING_EMAIL_TO` / `BOOKING_EMAIL_FROM` | Optional. New bookings are emailed to Viktoriia (see below) |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` | Optional. New bookings are sent to Telegram. If empty, nothing is sent and bookings still work |

Never commit `.env.local`.

### How it fits together

- `lib/design-texts.json`: every UA/EN text, extracted word for word from `design/design-final.dc.html`
  (`node scripts/extract-design-texts.mjs`). `lib/content.ts` adds the few new UI strings (errors, SEO) and the admin sections.
- Texts, photos, gallery, reviews, slots and bookings live in Neon (`schema.sql`). Admin saves call `revalidatePath`,
  so the static pages rebuild without a redeploy.
- `proxy.ts`: remembers the UA/EN choice in the `pf_lang` cookie and sends signed-out visitors from `/admin` to the login page.
  Every admin page and every `/api/admin/*` route also checks the signed `pf_admin` cookie on the server.
- Booking (`/api/booking`): server-side validation, honeypot field, "filled too fast" check, rate limit per hashed IP,
  and an atomic `UPDATE … WHERE status = 'available'` so one slot can never be booked twice. The level test is scored on the server.
- Uploads go straight from the browser to Vercel Blob (`/api/admin/blob` hands out short-lived tokens to a signed-in admin only),
  so files larger than Vercel's 4.5 MB request limit work (images up to 15 MB, PDFs up to 30 MB).
- Free materials: `materials` table; `/api/materials/[id]/download` counts the download and redirects to the PDF.
  Hidden sections are stored in `site_settings` (`hidden_sections`).
- Telegram notification runs after the response (`after()`), with a timeout, and can never break a booking.

### Where bookings go

Every booking is saved in the Neon database (`bookings` table) the moment the student presses "Confirm".
Viktoriia sees it right away in **/admin → Записи**. If set up, she also gets it instantly by email and/or Telegram.

### Email notifications (optional, free)

1. Create a free account at **resend.com**, ideally with the email that should receive the bookings.
2. Resend → API Keys → create a key → put it in `RESEND_API_KEY` on Vercel.
3. Set `BOOKING_EMAIL_TO` to that same email. Redeploy.
4. Until a domain is verified in Resend, emails come from `onboarding@resend.dev` and can only go to the
   Resend account's own email. After `parafluent.me` is connected, verify it in Resend (it shows DNS records to add)
   and set `BOOKING_EMAIL_FROM=ParaFluent <booking@parafluent.me>` to send to any address.
5. Replying to a booking email goes straight to the student.

### Telegram notifications (optional)

1. Viktoriia: in Telegram open **@BotFather** → `/newbot` → pick a name and a username ending in `bot`. BotFather sends a token.
2. Put the token on Vercel as `TELEGRAM_BOT_TOKEN` (Secret) and redeploy.
3. Viktoriia opens her new bot and presses **Start**.
4. In **/admin → Telegram** she presses **Підключити Telegram**. The site finds her chat by itself and sends a test message.
   (`TELEGRAM_CHAT_ID` is only needed if you want to force a specific chat.)

### Emails

- New booking → notice to Viktoriia (`BOOKING_EMAIL_TO`).
- New booking → confirmation to the student, in their language, with an `.ics` calendar file; replies go to Viktoriia.
  The wording and an optional permanent Google Meet link are in **/admin → Тексти → «Лист учню після запису»**.
