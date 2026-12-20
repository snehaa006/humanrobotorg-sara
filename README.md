# Humane Robotics Labs — website

A faithful rebuild of [humanerobot.org](https://www.humanerobot.org) as a React + TypeScript single-page app. Layout, type (Space Grotesk and JetBrains Mono), colours and copy follow the original; the additions are motion: word-by-word headlines, staggered section reveals, the handshake and reaching hands converging on load and on scroll, a drifting grid with a pointer light on dark panels, count-up stats, an animated nav underline, in-page video playback and animated glossary filters.

## Stack

- **Vite** + **React 19** + **TypeScript**
- **Tailwind CSS v4** with **shadcn/ui** components (`src/components/ui`)
- **react-router** with lazy-loaded routes and dynamic segments
- **motion** for scroll and interaction animation (respects reduced-motion)
- **cobe** for the WebGL globe on the East–West Corridor panels
- **react-hook-form** + **zod** for forms

## Getting started

```bash
npm install
```

```bash
npm run dev
```

| Script            | What it does                                    |
| ----------------- | ----------------------------------------------- |
| `npm run dev`     | Local dev server                                |
| `npm run build`   | Type-check, then build to `dist/` (with sitemap) |
| `npm run preview` | Serve the production build locally              |
| `npm run lint`    | Lint with oxlint                                |

## Routes

| Path                   | Page                                                      |
| ---------------------- | --------------------------------------------------------- |
| `/`                    | Home                                                      |
| `/robotics-companies`  | For robotics companies                                    |
| `/studies/:slug`       | One study step (discovery call → real-life deployment)    |
| `/research`            | Report, webinars, East–West corridor, publications        |
| `/our-work`            | Events, talks, press, essays                              |
| `/about`               | Story, timeline, founders, FAQ                            |
| `/team/:slug`          | Founder profile                                           |
| `/glossary`            | Searchable glossary and FAQ (filters sync to the URL)     |
| `/glossary/:slug`      | One glossary entry (153 entries)                          |
| `/contact`             | Book a call, email, message form                          |
| `/privacy`             | Privacy notice                                            |

## Editing content

All copy lives in `src/data/`, separate from layout:

- `site.ts` — contact email, socials, navigation, report banner
- `studies.ts` — the four study steps behind `/studies/:slug`
- `team.ts` — founder profiles behind `/team/:slug`
- `research.ts`, `work.ts`, `faq.ts` — page content
- `glossary.json` — glossary entries behind `/glossary/:slug`

Adding an entry to `studies.ts`, `team.ts` or `glossary.json` creates its page and its sitemap entry automatically.

## Forms

Set `VITE_FORM_ENDPOINT` (see `.env.example`) to POST submissions as JSON to a form service or your own API. Without it, the contact and report forms open the visitor's email app with the message filled in, addressed to the site email.

## Deploying

The build is static. It is live on Cloudflare Pages at https://humane-robotics-labs.pages.dev (project `humane-robotics-labs`, production branch `main`). To redeploy:

```bash
npm run build && npx wrangler@4.40.0 pages deploy dist --project-name humane-robotics-labs --branch main
```

Wrangler is pinned because newer releases turn `pages` commands into a Workers setup that edits `vite.config.ts` and `package.json`.

`public/_headers` keeps the `*.pages.dev` address out of search results, so only the real domain is indexed. SPA fallbacks are also included for Vercel (`vercel.json`) and Netlify (`public/_redirects`); other hosts need every path rewritten to `/index.html`. `robots.txt`, `sitemap.xml`, `llms.txt` and the social preview image (`og.jpg`) are served from the site root.
