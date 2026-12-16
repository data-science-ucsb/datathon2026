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

## Event years in Firebase

Registrations and teams carry an `eventYear` field (`src/firebase/eventYear.ts`). Docs from 2026 have no
field and count as 2026. New sign-ups and new teams get `CURRENT_EVENT_YEAR` (2027).

- A 2026 student who logs in is moved to 2027 on the same `registrations/{uid}` doc: their 2026 fields are
  copied to `pastEvents.2026`, and they start a fresh application (prefilled with their profile).
- The organizer dashboard has a 2027 / 2026 picker. Teams created in a year's view belong to that year.

## Testing the registration flow locally

```bash
npx firebase-tools emulators:start --only auth,firestore --project demo-datathon
VITE_USE_FIREBASE_EMULATORS=true VITE_FIREBASE_PROJECT_ID=demo-datathon VITE_FIREBASE_API_KEY=fake npm run dev
```

The emulator uses open security rules, so it doesn't test the real Firestore rules (they aren't in this repo).

## Archiving the 2026 site (later)

Postponed. When it's time: push a frozen branch from commit `5cbd6cf`, attach `2026.datathon.ucsdatascience.com`
to that branch in Vercel (Settings → Domains), add the CNAME Vercel shows, and add the subdomain to Firebase
Auth's authorized domains.

## UI skill

UI work uses [taste-skill](https://github.com/Leonxlnx/taste-skill). It's pinned in `skills-lock.json`
but not committed (it's ~40 MB). Install it locally with `npx skills add Leonxlnx/taste-skill`.
