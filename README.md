# Enes Aksoy — Portfolio

Single-page developer portfolio. Next.js (App Router), TypeScript, Tailwind CSS, Lucide React, Geist Mono. Visitor counter via optional Upstash Redis (`UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`); hidden when not configured.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
```

## Edit content

Everything lives in `data/portfolio.ts`:

- `links` — social URLs.
- `projects[].url` — set to a real `https://` URL; otherwise the card is non-clickable.
- `SITE_URL` — set to your domain for the canonical URL and Open Graph.

## Deploy to Vercel

1. Push this folder to a GitHub repository.
2. On vercel.com choose **Add New → Project** and import the repo.
3. Framework preset is detected as Next.js; keep the defaults and click **Deploy**.
4. Add your domain under **Settings → Domains**, then update `SITE_URL`.

Or with the CLI: `npx vercel` (preview) / `npx vercel --prod`.

## Hidden routes

- `/spotify` — redirects to the Spotify profile; not linked from the home page.
