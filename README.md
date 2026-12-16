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

Each year has its own collections (`src/firebase/eventYear.ts`), so a new year never changes an older year's data:

| Year | Registrations | Teams |
|---|---|---|
| 2026 | `registrations/{uid}` | `teams/{id}` |
| 2027 | `registrations_2027/{uid}` | `teams_2027/{id}` |

- New sign-ups go to `registrations_2027`. Everyone registers again for 2027: when a 2026 student logs in,
  they get a fresh, empty 2027 registration and their 2026 doc is left as it was.
- Organizer roles set on a 2026 account still count, so existing organizers don't need a 2027 doc.
- The organizer dashboard has a 2027 / 2026 picker that switches which collections it reads and writes.
- For a later year, bump `CURRENT_EVENT_YEAR` and add it to `EVENT_YEARS`.

**Before launch, paste `docs/firestore.reference.rules` into the Firebase console** (Firestore > Rules). It adds
`registrations_2027` and `teams_2027` with the same rules as 2026, and lets an organizer role on either year's
registration count. The repo's root `firestore.rules` is gitignored; `docs/` holds the reference copy.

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
