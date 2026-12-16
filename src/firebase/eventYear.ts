import { doc, updateDoc } from 'firebase/firestore';
import { db } from './config';

// Which datathon a registration or team belongs to.
// Docs written before this field existed (the 2026 event) have no `eventYear`, so they count as 2026.
export const CURRENT_EVENT_YEAR = 2027;
export const LEGACY_EVENT_YEAR = 2026;
export const EVENT_YEARS = [2027, 2026] as const;

export const eventYearOf = (data: { eventYear?: number | null } | null | undefined): number =>
  data?.eventYear ?? LEGACY_EVENT_YEAR;

// Fields that belong to the account itself and are never copied into a past-event snapshot.
const ACCOUNT_FIELDS = new Set(['uid', 'email', 'role', 'eventYear', 'pastEvents']);

type RegistrationLike = {
  uid: string;
  email: string;
  role?: string;
  eventYear?: number | null;
  pastEvents?: Record<string, Record<string, unknown>>;
};

/**
 * Registrations for one event year. A student who came back keeps a single `registrations/{uid}` doc
 * (so existing Firestore rules still apply); their older year lives under `pastEvents.<year>`.
 */
export function registrationsForYear<T extends RegistrationLike>(all: T[], year: number): T[] {
  const out: T[] = [];
  for (const reg of all) {
    if (eventYearOf(reg) === year) {
      out.push(reg);
    } else if (reg.pastEvents?.[String(year)]) {
      out.push({
        ...(reg.pastEvents[String(year)] as object),
        uid: reg.uid,
        email: reg.email,
        role: reg.role,
        eventYear: year,
      } as T);
    }
  }
  return out;
}

/**
 * Moves a returning student's registration onto the current year: the old year's event fields are
 * kept under `pastEvents.<oldYear>`, and the doc starts over as an incomplete application.
 * Profile fields (name, school, major...) stay on the doc so the new application form is prefilled.
 */
export async function rollRegistrationToCurrentYear(uid: string, data: RegistrationLike): Promise<void> {
  const oldYear = eventYearOf(data);
  if (oldYear >= CURRENT_EVENT_YEAR) return;

  const snapshot: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    if (!ACCOUNT_FIELDS.has(key) && value !== undefined) snapshot[key] = value;
  }

  await updateDoc(doc(db, 'registrations', uid), {
    [`pastEvents.${oldYear}`]: snapshot,
    eventYear: CURRENT_EVENT_YEAR,
    status: 'incomplete',
    applicationCompleted: false,
    applicationSubmittedAt: null,
    isCheckedIn: false,
    createdAt: new Date().toISOString(),
  });
}
