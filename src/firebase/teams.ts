// Student-run teams for the current event year (`teams_<year>`, never the 2026 `teams` collection).
//
// A team doc:
//   teamCode    short id shown to organizers; for a student-made team it is also the doc id
//   teamName    chosen by the student who starts the team; organizer teams are named "Team N" (see nextGenericTeamName)
//   teamNumber  display/sort order for organizers
//   leaderUid   the member who started the team, or whoever they handed it to. A team with nobody on it has no
//               leader; the first person to join it becomes the leader.
//   members     [{ uid, name, email }]
//   memberUids  the same uids as `members`, kept in step so the Firestore rules can check who changed what
//   open        false when the leader has locked the team to new members (missing counts as open)
//   createdBy   'organizer' on teams made from the organizer dashboard (they have no leader and are never
//               deleted when the last student leaves)
//   eventYear, createdAt
//
// Writes run in transactions so two people joining at once can't push a team past MAX_TEAM_SIZE.
// That limit is enforced here for students only; organizers can add past it, and the Firestore rules don't check it.
import { collection, deleteField, doc, getDocFromServer, getDocsFromServer, limit, query, runTransaction, updateDoc, where } from 'firebase/firestore';
import { customAlphabet } from 'nanoid';
import { db } from './config';
import { CURRENT_EVENT_YEAR, registrationsCollection, teamsCollection } from './eventYear';

export const MAX_TEAM_SIZE = 5;
export const MAX_TEAM_NAME_LENGTH = 40;

// No 0/O or 1/I/L, so codes are easy to read aloud.
const newTeamCode = customAlphabet('23456789ABCDEFGHJKMNPQRSTUVWXYZ', 6);

export interface TeamMember {
  uid: string;
  name: string;
  email: string;
}

export interface Team {
  id: string;
  teamNumber?: number;
  teamCode: string;
  teamName?: string;
  leaderUid?: string;
  members: TeamMember[];
  memberUids?: string[];
  open?: boolean;
  createdBy?: 'organizer';
  createdAt: string;
  eventYear?: number;
}

// Teams made before the lock switch have no `open` field and count as open (unlocked).
export const isTeamOpen = (team: Pick<Team, 'open'>) => team.open !== false;

export const teamDisplayName = (team: Pick<Team, 'teamName' | 'teamNumber' | 'teamCode'>) =>
  team.teamName || (team.teamNumber ? `Team ${team.teamNumber}` : `Team ${team.teamCode}`);

// The next free "Team N" name: one past the highest N among teams shown as "Team <number>".
// Custom-named teams don't count, so making "Null Hypothesis" doesn't use up a number.
export const nextGenericTeamName = (teams: Pick<Team, 'teamName' | 'teamNumber' | 'teamCode'>[]) => {
  const highest = teams.reduce((max, team) => {
    // Only real names and team numbers count, never the "Team <code>" fallback (a code can be all digits).
    const shown = team.teamName ?? (team.teamNumber ? `Team ${team.teamNumber}` : '');
    const match = /^team\s+(\d+)$/i.exec(shown.trim());
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `Team ${highest + 1}`;
};

// Organizer teams made before `createdBy` existed are recognised while they have no leader (a student-made team
// always has one). Every organizer team made since carries `createdBy`, which is what keeps it once it gets a leader.
export const isOrganizerTeam = (team: Pick<Team, 'createdBy' | 'leaderUid'>) =>
  team.createdBy === 'organizer' || !team.leaderUid;

// An error whose message is meant for the student.
export class TeamError extends Error {}

// One team per person. The page hides Join/Create once you're on a team, but another open tab (or a click right
// after joining, before the list refreshes) could still try, so ask the server first.
async function assertNotOnTeam(uid: string): Promise<void> {
  const onTeam = await getDocsFromServer(
    query(collection(db, teamsCollection()), where('memberUids', 'array-contains', uid), limit(1))
  );
  if (!onTeam.empty) throw new TeamError("You're already on a team. Leave it before joining or starting another.");
}

// Creating or joining a team needs a submitted application (the Firestore rules check this too). Checking here
// as well means a tab that hasn't caught up with an unsubmit gets a clear message instead of a permissions error.
async function assertApplicationSubmitted(uid: string): Promise<void> {
  const registration = await getDocFromServer(doc(db, registrationsCollection(), uid));
  if (registration.data()?.applicationCompleted !== true) {
    throw new TeamError('Submit your application before starting or joining a team.');
  }
}

export async function createTeam(me: TeamMember, teamName: string, teamNumber: number): Promise<string> {
  const name = teamName.trim();
  if (!name) throw new TeamError('Give your team a name.');
  if (name.length > MAX_TEAM_NAME_LENGTH) throw new TeamError(`Team names can be at most ${MAX_TEAM_NAME_LENGTH} characters.`);
  await assertApplicationSubmitted(me.uid);
  await assertNotOnTeam(me.uid);
  return writeNewTeam({
    teamName: name,
    teamNumber,
    leaderUid: me.uid,
    members: [me],
    memberUids: [me.uid],
  });
}

// Organizer "Create new team": an empty, leaderless team named "Team N", stored the same way as a student team.
export async function createOrganizerTeam(teamName: string, teamNumber: number): Promise<string> {
  return writeNewTeam({
    teamName,
    teamNumber,
    members: [],
    memberUids: [],
    createdBy: 'organizer',
  });
}

// Every new team gets a fresh 6-character code that is also its doc id.
async function writeNewTeam(fields: Record<string, unknown>): Promise<string> {
  // A clash is very unlikely, but a new code costs nothing.
  for (let attempt = 0; attempt < 5; attempt++) {
    const teamCode = newTeamCode();
    const ref = doc(db, teamsCollection(), teamCode);
    const created = await runTransaction(db, async (tx) => {
      if ((await tx.get(ref)).exists()) return false;
      tx.set(ref, {
        teamCode,
        open: true,
        ...fields,
        eventYear: CURRENT_EVENT_YEAR,
        createdAt: new Date().toISOString(),
      });
      return true;
    });
    if (created) return teamCode;
  }
  throw new TeamError("Couldn't create the team. Please try again.");
}

// `members` and `memberUids` are kept in the same order (join order). The stored `memberUids` is what the
// Firestore rules compare against, so every write starts from it rather than rebuilding it from `members`.
const storedUids = (team: Omit<Team, 'id'>) => team.memberUids ?? (team.members ?? []).map((member) => member.uid);

// Students find teams by browsing/searching the list, then join by the team's doc id.
// Joining appends you to the end of both lists (the rules require exactly that). If the team has no leader
// (an empty organizer team), the first member in join order becomes the leader, which is you if it was empty.
export async function joinTeam(me: TeamMember, teamId: string): Promise<void> {
  await assertApplicationSubmitted(me.uid);
  await assertNotOnTeam(me.uid);
  await addToTeam(teamId, me);
}

// Shared by students joining and organizers adding someone. Runs in a transaction on the latest copy of the team,
// so a join, leave or organizer change happening at the same moment is never overwritten.
// The size limit and a locked team only stop students; organizers pass byOrganizer to add anyone anyway.
export async function addToTeam(teamId: string, me: TeamMember, { byOrganizer = false } = {}): Promise<void> {
  const ref = doc(db, teamsCollection(), teamId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new TeamError('That team no longer exists.');
    const team = snap.data() as Omit<Team, 'id'>;
    const members = team.members ?? [];
    const uids = storedUids(team);
    if (uids.includes(me.uid)) return;
    if (!byOrganizer && !isTeamOpen(team)) throw new TeamError("That team is locked. Ask its leader to unlock it.");
    if (!byOrganizer && uids.length >= MAX_TEAM_SIZE) throw new TeamError(`That team is full (${MAX_TEAM_SIZE} people max).`);
    const newUids = [...uids, me.uid];
    tx.update(ref, {
      members: [...members, me],
      memberUids: newUids,
      ...(!team.leaderUid && { leaderUid: newUids[0] }),
    });
  });
}

// Takes `uid` off the team: a member leaving, or the leader removing someone. Everyone after them moves up one
// place in both lists. If the leader leaves, the next member in join order takes over. The last one out deletes a
// student-made team; an organizer-made team is left in place, empty and leaderless, so whoever joins next leads it.
// Organizers pass keepEmpty, so removing the last person leaves the team in place instead of deleting it.
export async function removeFromTeam(teamId: string, uid: string, { keepEmpty = false } = {}): Promise<void> {
  const ref = doc(db, teamsCollection(), teamId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) return;
    const team = snap.data() as Omit<Team, 'id'>;
    const uids = storedUids(team);
    if (!uids.includes(uid)) return;
    const remainingUids = uids.filter((memberUid) => memberUid !== uid);
    const remaining = (team.members ?? []).filter((member) => member.uid !== uid);
    if (remainingUids.length === 0 && !keepEmpty && !isOrganizerTeam(team)) {
      tx.delete(ref);
      return;
    }
    tx.update(ref, {
      members: remaining,
      memberUids: remainingUids,
      // An emptied organizer team also unlocks, so it can't stay locked with no one on it to unlock it.
      ...(remainingUids.length === 0
        ? { leaderUid: deleteField(), open: true }
        : team.leaderUid === uid && { leaderUid: remainingUids[0] }),
    });
  });
}

// Leader locks (open: false) or unlocks the team to new members. People already on it are unaffected.
export async function setTeamOpen(teamId: string, open: boolean): Promise<void> {
  await updateDoc(doc(db, teamsCollection(), teamId), { open });
}

// Leader hands the lead to another member; the old leader stays on the team.
export async function makeLeader(teamId: string, uid: string): Promise<void> {
  const ref = doc(db, teamsCollection(), teamId);
  await runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new TeamError('That team no longer exists.');
    const team = snap.data() as Omit<Team, 'id'>;
    if (!storedUids(team).includes(uid)) throw new TeamError("They're no longer on the team.");
    tx.update(ref, { leaderUid: uid });
  });
}

// Takes `uid` off every team they're on, exactly like leaving (lead passes on; a student team they were last on
// is deleted). Used when someone unsubmits their application, since a team needs a submitted application.
export async function leaveAllTeams(uid: string): Promise<void> {
  const teams = await getDocsFromServer(query(collection(db, teamsCollection()), where('memberUids', 'array-contains', uid)));
  for (const team of teams.docs) {
    await removeFromTeam(team.id, uid);
  }
}
