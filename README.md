# Greetings from Kenosha (`greetingsfromkenosha.com`)

A standalone civic cultural publication, 1930s WPA postcard archive, and interactive living history atlas celebrating Kenosha, Wisconsin — created by **Todd Burleson** ([toddburlesonwonders.com](https://toddburlesonwonders.com)).

## Quick Commands

```bash
npm install      # Install dependencies
npm run dev      # Start local dev server (http://localhost:4321)
npm run build    # Build static site to dist/
npm run preview  # Preview production build locally
```

## How to Publish a New Field Journal (e.g., No. 30)

1. Drop the new postcard artwork into `public/assets/` (e.g., `Todd Burleson - 30.jpeg`).
2. Add one JSON file to `src/content/stops/` (e.g., `30-landmark-name.json`), copying any existing stop file as a template.
3. Run `npm run build` (or push to `main` on GitHub).

Astro automatically updates:
- The **Homepage** spotlight, progress bar (`X of 100`), and filterable archive
- The auto-generated **Stop Dossier** (`/stops/no-30-...`) with 3D flippable postcard and Open Graph preview
- The **Interactive WPA Atlas** (`/atlas`) pin, sidebar TOC, and lightbox
- `sitemap-index.xml`

## Deploying to Cloudflare Pages (Free Tier)

1. In Cloudflare Dashboard, go to **Workers & Pages → Create → Pages → Connect to Git**.
2. Select `burlesot1969/greetingsfromkenosha`.
3. Use these build settings:
   - **Framework preset:** `Astro`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
4. Add custom domain `greetingsfromkenosha.com` (and `www.greetingsfromkenosha.com`) under **Custom domains** — Cloudflare automatically provisions HTTPS and activates `public/_redirects` and `public/_headers`.

## Repository Layout

- `src/content/stops/` — Single source of truth for all Field Journals (`No. 00`–`No. 29`) & Waypoints (`WP01`)
- `src/pages/` — Publication Homepage, `/atlas`, `/stops/[slug]`, `/features/forward-together`, `/about`, `/goods`, `/404`
- `src/scripts/atlas/` — Interactive Leaflet + MapLibre WPA map, Era Jukebox, 3D postcard lightbox, and Curator Layer
- `public/assets/` — Web-ready images, SVGs, favicons, audio, and banner media
- `archive/` — Non-deployed originals (raw Field Journal `.txt` archives, raw mural originals, raw sticker draft)
- Git branch `legacy-gh-pages-backup` — Snapshot of the original vanilla GitHub Pages site before migration
