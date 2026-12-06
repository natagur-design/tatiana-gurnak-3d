# Tatiana Gurnak, 3D visualization of interiors and exteriors

Portfolio website for Tatiana Gurnak, a 3D visualizer of interiors and exteriors.
A single scrolling page: scroll-driven hero and banner video, a portfolio of projects
with galleries, services, about, and contacts with a request form. The pages are static;
the only server code sends the form on to email and Telegram. No database, no analytics,
no cookies.

## Stack

- [Next.js](https://nextjs.org) (App Router) and TypeScript
- CSS Modules, CSS variables, Grid and Flexbox
- [next-intl](https://next-intl.dev) for texts and localized URLs: English, Russian and Ukrainian (`/en`, `/ru`, `/uk`)
- [GSAP](https://gsap.com) with ScrollTrigger for the scroll animations
- `next/image` and `next/font` for images and fonts

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open <http://localhost:3000/en>.

| Script                 | What it does                      |
| ---------------------- | --------------------------------- |
| `npm run dev`          | development server                |
| `npm run build`        | production build                  |
| `npm run start`        | serve the production build        |
| `npm run lint`         | ESLint                            |
| `npm run typecheck`    | TypeScript check                  |
| `npm run format`       | format everything with Prettier   |
| `npm run format:check` | check formatting without changing |

## Project structure

```
messages/<lang>.json      all texts, one file per language (en, ru, uk)
public/images/            portfolio photos (WebP), named <project>-<number>.webp
public/hero/, banner/     frame sequences for the two scroll-driven videos
src/app/[locale]/         the page, the privacy policy page, layout and metadata
src/components/           Header, Hero, Projects, Banner, Services, About, Footer, ...
src/config/contacts.ts    contact links (WhatsApp, Instagram, Telegram, email) and site URL
src/data/projects.ts      the list of projects and their photos
src/i18n/                 routing and request configuration for next-intl
src/app/actions.ts        receives the contact form on the server
src/lib/contactForm.ts    the form's fields and checks, shared by browser and server
src/lib/server/           sending to Telegram and email, and the rate limit
src/lib/frames.ts         plays a frame sequence on a canvas, driven by scroll
```

## Editing the content

- **Contacts:** edit `src/config/contacts.ts`. A link left empty is hidden on the site
  (the email icon is the exception: it stays on show without a link until an address is set).
- **Add a project:** put photos in `public/images/` (the first one is the cover), add an entry to
  `src/data/projects.ts`, and add its title, kind and description to every `messages/<lang>.json` under
  `projects.items.<id>`.
- **Texts:** everything visible is in `messages/en.json`, `messages/ru.json` and `messages/uk.json`. Keep the three files in step: the same keys in each.
- **Add a language:** add a file in `messages/`, add the code to `locales` in `src/i18n/routing.ts` (and its label to `LOCALE_LABELS`), and, if the script needs other letters than Latin, a font in `src/app/[locale]/layout.tsx`. The language switcher picks it up.

## Images

- The site uses WebP files in `public/images`. The JPEG originals are kept in an archive outside
  the repository.
- To prepare a new photo, convert the full-size original to WebP at quality 92 (long side up to
  3000 px), for example with [Squoosh](https://squoosh.app) or `sharp`, and put its real pixel
  size into `src/data/projects.ts`.
- `next/image` makes smaller copies for each screen. The qualities and widths are set in
  `next.config.ts`, the `sizes` hints in `src/lib/imageSizes.ts`.
- AVIF is not used: in a test on the renders it was only about 13% smaller than WebP.

## Environment

`NEXT_PUBLIC_SITE_URL` is the public address of the site, for example
`https://example.com`. It is used for canonical links, `hreflang`, Open Graph, `sitemap.xml`
and `robots.txt`. Set it in the hosting settings before the production build. Without it the
links point to `http://localhost:3000`.

## Contact form

Until the keys below are set, the form cannot send: a visitor is told so and asked to write
through the contact icons. Nothing is stored. The keys are secrets: keep them in `.env.local` and in the hosting settings, never in
the repository (the names are listed in `.env.example`).

**Telegram**

1. In Telegram, open `@BotFather`, send `/newbot` and follow the steps. It gives a token:
   `TELEGRAM_BOT_TOKEN`.
2. From the account that should receive the requests, open the new bot and press **Start**
   (a bot cannot write first).
3. Open `https://api.telegram.org/bot<token>/getUpdates` in a browser and copy the number in
   `"chat":{"id":...}`: `TELEGRAM_CHAT_ID`.

**Email**

1. Sign up at [resend.com](https://resend.com) with the address that should receive the
   requests (the one in `src/config/contacts.ts`). Without an own domain Resend delivers only
   to that address.
2. Create an API key with sending access: `RESEND_API_KEY`.

**Netlify:** Project configuration, Environment variables, add the values, then deploy again
(Deploys, Trigger deploy).

Spam is held back by a hidden "honeypot" field and a limit of 5 messages per visitor in 10
minutes. The limit lives in memory, so on serverless hosting it slows abuse down rather than
ruling it out.

## Deployment

Live site: <https://tatiana-gurnak-3d.netlify.app>

The site is hosted on [Netlify](https://www.netlify.com) and is deployed from the `main` branch
of this repository: every push to `main` builds and publishes it automatically. Netlify detects
Next.js on its own (build command `npm run build`). The only setting needed is the environment
variable `NEXT_PUBLIC_SITE_URL` (see above). The project also builds and runs on any other host
that supports Next.js, for example Vercel.

## Frame sequences

The hero and the "Show the space" banner are played from numbered WebP frames
(`public/hero`, `public/banner`) drawn on a canvas as you scroll. To use another clip, export
new frames with the same naming (`f001.webp`, `f002.webp`, ...) and set the frame count in
`src/components/Hero.tsx` or `src/components/Banner.tsx`.
