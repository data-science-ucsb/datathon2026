import { CURRENT_EVENT_YEAR } from '../firebase/eventYear';

// 2026 values, still used by the full event site (Home). Update them for 2027 before turning COMING_SOON off.
export const EVENT_NAME = "Data4Good";
export const EVENT_DATE = "Feb 21-22, 2026";
export const LOCATION = "Loma Pelona Center";

// While true, "/" shows the 2027 coming-soon page instead of the full event site,
// and the navbar hides links to sections that don't exist yet.
export const COMING_SOON = true;
export const EVENT_YEAR = CURRENT_EVENT_YEAR;
