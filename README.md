# DSA Prep Sheets

Interactive dual-sheet coding tracker for **TCS NQT 150** (144 problems) and **Placements 250+ Refined** (183 deduplicated problems), with verified **LeetCode**, **CodeChef**, and **Codeforces** equivalents for every problem.

## Features

- **Dual Curated Sheets**: Switch seamlessly between `TCS NQT 150` and `Placements 250+ Refined` with topic grouping or flat list view.
- **Persistent Progress & State**: Automatically saves solved status, revisit bookmarks, personal notes, activity heatmap, active filters, collapsed topics, timer mode, and theme in dual browser storage (`localStorage` + `IndexedDB`), with cross-tab synchronization.
- **Cross-Device Cloud Sync (Optional)**: Sign in with Google via Firebase Authentication to merge and sync your sheets, notes, heatmap, and workspace preferences across devices via Cloud Firestore.
- **6-Month Activity Heatmap & Streak Tracker**: Combined daily solve calendar across both sheets alongside current streak, active days, and best streak stats.
- **Built-in Practice Timer**: Compact `25m`, `45m`, and Stopwatch timer integrated into the overview panel and problem drawer.
- **Slide-Over Problem Drawer**: Approach hints (toggleable), target time/space complexity, direct platform links, and personal notes.
- **Topic Mastery & Revision Queue**: Dedicated views to track per-topic completion and review bookmarked or noted problems.
- **Exports & Portable Backup**: Copy rich formatted tables for Google Docs, export CSV for Google Sheets/Excel, copy Markdown tables for Notion, or import/export full JSON backups.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Persistence & Auth**: `localStorage`, IndexedDB, Firebase Auth (Google Sign-In), Cloud Firestore

## Local Development

```bash
npm install
npm run dev
```

Type-check and build for production:

```bash
npm run lint
npm run build
```

The production bundle is generated in `dist/`.

## Deploying to Cloudflare

This app compiles to a static bundle in `dist/` with no server-side secrets required.

### Option 1: Cloudflare Pages (GitHub)
1. Push this repository to GitHub.
2. Open **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git**.
3. Configure build settings:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`

### Option 2: Cloudflare Workers Static Assets / Wrangler CLI
```bash
npm install && npm run build
npx wrangler deploy --assets=dist
```
Or for Pages via CLI:
```bash
npx wrangler pages deploy dist --project-name=dsa-prep-sheets
```

### Enable Cloud Sync on Your Deployed URL
After deploying, add your live `*.pages.dev`, `*.workers.dev`, or custom domain under:
**Firebase Console → Authentication → Settings → Authorized domains**
so Google Sign-In works on your hosted site.

## Firestore Rules

Security rules live in `firestore.rules` and restrict every `userSheets` and `userPreferences` document to its verified owner (`request.auth.uid`). Review `firestore.rules` before sharing broadly and lint anytime with:

```bash
npx eslint firestore.rules
```
