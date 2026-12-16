# UCSB Datathon website

React + Vite + Tailwind (CDN) site, deployed on Vercel (`vercel.json` rewrites every path to the SPA).
Production: https://datathon.ucsdatascience.com

## Local development

```bash
npm install
npm run dev        # http://localhost:3000
```

Firebase keys come from `VITE_FIREBASE_*` env vars (set in Vercel, or in a local `.env`).

## 2027 coming-soon mode

`src/data/event.ts` has a `COMING_SOON` flag. While it's `true`, `/` shows `src/pages/ComingSoon.tsx`
and the navbar hides the section and registration links. Set it to `false` once the 2027 site is ready (and update `EVENT_DATE`,
`LOCATION`, and the theme in `EVENT_NAME`, which still hold the 2026 values).

## Archiving the 2026 site at 2026.datathon.ucsdatascience.com

The 2026 site lives on as a frozen branch, served on its own subdomain by the same Vercel project.

1. Create the archive branch from the last 2026 commit:
   `git push origin 5cbd6cf:refs/heads/archive-2026`
2. Vercel → this project → Settings → Domains → Add `2026.datathon.ucsdatascience.com`, and set its
   Git branch to `archive-2026`.
3. Branch domains build with the **Preview** environment, so make sure the `VITE_FIREBASE_*` variables
   are enabled for Preview (Settings → Environment Variables), then redeploy `archive-2026`.
4. At the DNS provider for `ucsdatascience.com`, add the record Vercel shows (normally
   `CNAME 2026.datathon → cname.vercel-dns.com`).
5. Firebase console → Authentication → Settings → Authorized domains → add
   `2026.datathon.ucsdatascience.com` so login still works on the archive.

## UI skill

UI work uses [taste-skill](https://github.com/Leonxlnx/taste-skill). It's pinned in `skills-lock.json`
but not committed (it's ~40 MB). Install it locally with `npx skills add Leonxlnx/taste-skill`.
