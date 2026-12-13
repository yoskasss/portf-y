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

## Security news (`/news`)

GitHub Actions runs `scraper/` every hour, appends new items to `data/news/*.jsonl` and commits.
Vercel then rebuilds the site, so the news is embedded in static HTML. Old items are never removed.

Setup (once):

1. Push the project **including the `.github` folder** to GitHub.
2. GitHub: Settings -> Actions -> General -> Workflow permissions -> **Read and write permissions**.
3. GitHub: Actions -> "Haberleri güncelle" -> **Run workflow** for the first scan.

- Sources: `scraper/sources.json`. Frequency: `cron` in `.github/workflows/update.yml`.
- Optional secret: `NVD_API_KEY`.
- The workflow commits as the repository owner, because Vercel Hobby may not deploy other authors. Change this if the repo belongs to an organization.
- Test locally: `pip install -r scraper/requirements.txt && (cd scraper && python -m cybernews.build)`.
