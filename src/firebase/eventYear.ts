// Which datathon a registration or team belongs to.
//
// Each event year has its own Firestore collections, so a new year never touches an older year's data:
//   2026 (and anything before this split): `registrations/{uid}` and `teams/{id}`
//   2027 onward: `registrations_<year>/{uid}` and `teams_<year>/{id}`
// Everyone registers again for a new year: a returning student gets a fresh doc in the new collection.
export const CURRENT_EVENT_YEAR = 2027;
export const LEGACY_EVENT_YEAR = 2026;
export const EVENT_YEARS = [2027, 2026] as const;

export const registrationsCollection = (year: number = CURRENT_EVENT_YEAR): string =>
  year <= LEGACY_EVENT_YEAR ? 'registrations' : `registrations_${year}`;

export const teamsCollection = (year: number = CURRENT_EVENT_YEAR): string =>
  year <= LEGACY_EVENT_YEAR ? 'teams' : `teams_${year}`;
