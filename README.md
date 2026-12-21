# Humane Robotics Labs

Rebuild of [humanerobot.org](https://www.humanerobot.org) with added motion. Live at https://humane-robotics-labs.pages.dev

**Stack:** Vite, React 19, TypeScript, Tailwind v4, shadcn/ui, react-router, motion.

## Run

```bash
npm install
npm run dev
```

`npm run build` type-checks and builds to `dist/`. `npm run lint` runs oxlint.

## Content

All copy lives in `src/data/`. New entries in `studies.ts`, `team.ts` or `glossary.json` get their own page.

## Deploy

```bash
npm run build && npx wrangler@4.40.0 pages deploy dist --project-name humane-robotics-labs --branch main
```

Keep wrangler at 4.40.0: newer versions rewrite the project config.
