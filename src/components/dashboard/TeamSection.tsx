import React, { useMemo, useState } from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import {
  MAX_TEAM_NAME_LENGTH,
  MAX_TEAM_SIZE,
  TeamError,
  createTeam,
  isOrganizerTeam,
  isTeamOpen,
  joinTeam,
  makeLeader,
  removeFromTeam,
  setTeamOpen,
  teamDisplayName,
  type Team,
  type TeamMember,
} from '../../firebase/teams';

interface TeamSectionProps {
  me: TeamMember;
  myTeam: Team | null;
  teams: Team[];
  // Starting or joining a team needs a submitted application; leaving or managing one doesn't.
  canJoin: boolean;
  nextTeamNumber: number;
}

const LockIcon: React.FC<{ locked: boolean }> = ({ locked }) => (
  <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    {locked ? (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    ) : (
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 11V7a4 4 0 118 0m-4 8v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2z" />
    )}
  </svg>
);

const messageFor = (error: unknown, fallback: string) => {
  if (error instanceof TeamError) return error.message;
  console.error(error);
  return fallback;
};

const TeamSection: React.FC<TeamSectionProps> = ({ me, myTeam, teams, canJoin, nextTeamNumber }) => {
  const [teamName, setTeamName] = useState('');
  const [search, setSearch] = useState('');
  const [busy, setBusy] = useState<string | null>(null);
  const [createError, setCreateError] = useState('');
  const [listError, setListError] = useState('');
  const [teamError, setTeamError] = useState('');
  const [confirming, setConfirming] = useState<string | null>(null);

  const run = async (key: string, action: () => Promise<unknown>, onError: (message: string) => void, fallback: string) => {
    setBusy(key);
    onError('');
    try {
      await action();
      setConfirming(null);
    } catch (error) {
      onError(messageFor(error, fallback));
    } finally {
      setBusy(null);
    }
  };

  // Matches the team name or any member's name.
  const visibleTeams = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return teams;
    return teams.filter(
      (team) =>
        teamDisplayName(team).toLowerCase().includes(term) ||
        team.members.some((member) => member.name.toLowerCase().includes(term))
    );
  }, [teams, search]);

  const isLeader = myTeam?.leaderUid === me.uid;
  const isLocked = !!myTeam && !isTeamOpen(myTeam);

  return (
    <div className="space-y-6">
      {myTeam ? (
        <section className="rounded-3xl bg-[#1c2340] border border-white/10 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9aa0b4] mb-2">Your team</p>
              <h2 className="font-display text-3xl font-semibold tracking-tight">{teamDisplayName(myTeam)}</h2>
              <p className="mt-1 text-sm text-[#9aa0b4]">
                {myTeam.members.length > MAX_TEAM_SIZE
                  ? `${myTeam.members.length} members`
                  : `${myTeam.members.length} of ${MAX_TEAM_SIZE} spots filled`}
              </p>
            </div>
            <div className="flex flex-col items-start sm:items-end gap-1.5">
              {isLeader ? (
                <button
                  type="button"
                  role="switch"
                  aria-checked={isLocked}
                  aria-describedby="team-lock-hint"
                  disabled={busy !== null}
                  onClick={() =>
                    run('lock', () => setTeamOpen(myTeam.id, isLocked), setTeamError, "Couldn't update the team. Please try again.")
                  }
                  className="group inline-flex items-center gap-2 text-sm font-medium disabled:opacity-60 focus-visible:outline-none"
                >
                  <LockIcon locked={isLocked} />
                  Lock team
                  <span
                    className={`relative inline-flex h-6 w-11 shrink-0 rounded-full transition-colors group-focus-visible:ring-2 group-focus-visible:ring-[#fcd20f] group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-[#1c2340] ${
                      isLocked ? 'bg-[#fcd20f]' : 'bg-white/20'
                    }`}
                  >
                    <span
                      className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        isLocked ? 'translate-x-5' : ''
                      }`}
                    />
                  </span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-sm font-medium">
                  <LockIcon locked={isLocked} />
                  {isLocked ? 'Locked' : 'Open'}
                </span>
              )}
              <p id="team-lock-hint" className="text-xs text-[#9aa0b4]">
                {isLocked ? 'No one new can join.' : 'Anyone can join from the list.'}
              </p>
            </div>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {myTeam.members.map((member) => {
              const isYou = member.uid === me.uid;
              const removeKey = `remove:${member.uid}`;
              const leadKey = `lead:${member.uid}`;
              return (
                <li
                  key={member.uid}
                  className={`rounded-2xl p-3 ${
                    isYou ? 'bg-[#273f87]/50 border border-[#3a56a8]' : 'bg-white/[0.04] border border-white/5'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f6f4ee] text-[#151a2d] font-display font-semibold">
                      {member.name.charAt(0).toUpperCase()}
                    </span>
                    <span className="min-w-0">
                      {/* The name shortens with "…" but the You/Leader tags always stay visible */}
                      <span className="flex items-baseline gap-2 font-medium">
                        <span className="truncate">{member.name}</span>
                        {isYou && <span className="shrink-0 text-xs font-semibold text-[#fcd20f]">You</span>}
                        {member.uid === myTeam.leaderUid && (
                          <span className="shrink-0 text-xs font-semibold text-[#9fb4f0]">Leader</span>
                        )}
                      </span>
                      <span className="block truncate text-sm text-[#9aa0b4]">{member.email}</span>
                    </span>
                  </div>

                  {isLeader && !isYou && (
                    confirming === removeKey ? (
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <span className="text-sm">Remove {member.name}?</span>
                        <Button
                          size="sm"
                          variant="light"
                          disabled={busy !== null}
                          onClick={() => run(removeKey, () => removeFromTeam(myTeam.id, member.uid), setTeamError, "Couldn't remove them. Please try again.")}
                        >
                          {busy === removeKey ? 'Removing...' : 'Remove'}
                        </Button>
                        <Button size="sm" variant="ghost" disabled={busy !== null} onClick={() => setConfirming(null)}>
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy !== null}
                          onClick={() => run(leadKey, () => makeLeader(myTeam.id, member.uid), setTeamError, "Couldn't hand over leadership. Please try again.")}
                        >
                          {busy === leadKey ? 'Updating...' : 'Make leader'}
                        </Button>
                        <Button size="sm" variant="ghost" disabled={busy !== null} onClick={() => setConfirming(removeKey)}>
                          Remove
                        </Button>
                      </div>
                    )
                  )}
                </li>
              );
            })}
          </ul>

          {teamError && <p role="alert" className="mt-4 text-sm text-red-400">{teamError}</p>}

          <div className="mt-6 pt-6 border-t border-white/10 flex flex-wrap items-center gap-3">
            {confirming === 'leave' ? (
              <>
                <span className="text-sm">
                  {myTeam.members.length === 1 && !isOrganizerTeam(myTeam)
                    ? "You're the only member, so leaving deletes the team."
                    : isLeader
                      ? `Leave the team? ${myTeam.members.find((member) => member.uid !== me.uid)?.name} will become the leader.`
                      : 'Leave the team?'}
                </span>
                <Button
                  size="sm"
                  variant="light"
                  disabled={busy !== null}
                  onClick={() => run('leave', () => removeFromTeam(myTeam.id, me.uid), setTeamError, "Couldn't leave the team. Please try again.")}
                >
                  {busy === 'leave' ? 'Leaving...' : 'Leave team'}
                </Button>
                <Button size="sm" variant="ghost" disabled={busy !== null} onClick={() => setConfirming(null)}>
                  Stay
                </Button>
              </>
            ) : (
              <Button size="sm" variant="outline" disabled={busy !== null} onClick={() => setConfirming('leave')}>
                Leave team
              </Button>
            )}
          </div>
        </section>
      ) : canJoin ? (
        <form
          className="rounded-3xl bg-[#1c2340] border border-white/10 p-6 sm:p-8"
          onSubmit={(event) => {
            event.preventDefault();
            // Names are unique (ignoring case and spaces at the ends), so two teams can't both be "Team 1".
            const taken = teams.some((team) => teamDisplayName(team).trim().toLowerCase() === teamName.trim().toLowerCase());
            if (taken) {
              setCreateError(`There's already a team called "${teamName.trim()}". Pick another name.`);
              return;
            }
            run('create', () => createTeam(me, teamName, nextTeamNumber), setCreateError, "Couldn't create your team. Please try again.");
          }}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9aa0b4] mb-2">Start a team</p>
          <h2 className="font-display text-3xl font-semibold tracking-tight">Create your own team</h2>
          <p className="mt-2 text-[#9aa0b4]">
            You'll be the team leader. Teams are up to {MAX_TEAM_SIZE} people, and anyone can find yours in the list below and
            join. Once your team is set, lock it so no one else can.
          </p>
          <div className="mt-5 flex flex-col sm:flex-row sm:items-end gap-3">
            <div className="flex-1">
              <Label htmlFor="team-name" className="mb-2">Team name</Label>
              <Input
                id="team-name"
                value={teamName}
                maxLength={MAX_TEAM_NAME_LENGTH}
                onChange={(event) => setTeamName(event.target.value)}
                placeholder="e.g. Team Rocket"
                disabled={busy !== null}
              />
            </div>
            <Button type="submit" disabled={busy !== null || !teamName.trim()}>
              {busy === 'create' ? 'Creating...' : 'Create team'}
            </Button>
          </div>
          {createError && <p role="alert" className="mt-2 text-sm text-red-400">{createError}</p>}
        </form>
      ) : (
        <section className="rounded-3xl bg-[#f6f4ee] text-[#151a2d] p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold tracking-tight">Submit your application first</h2>
          <p className="mt-1 text-[#5b6070]">Once it's in, you can start a team or join one below.</p>
        </section>
      )}

      <section className="rounded-3xl bg-[#1c2340] border border-white/10 p-6 sm:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9aa0b4] mb-2">Find a team</p>
            <h2 className="font-display text-3xl font-semibold tracking-tight">All teams</h2>
            <p className="mt-2 text-[#9aa0b4]">
              {teams.length} team{teams.length !== 1 ? 's' : ''} so far.
              {myTeam ? ' Leave your current team to join a different one.' : ''}
            </p>
          </div>
          <div className="w-full sm:w-72">
            <Label htmlFor="team-search" className="sr-only">Search teams</Label>
            <Input
              id="team-search"
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by team or member name"
            />
          </div>
        </div>

        {listError && <p role="alert" className="mb-4 text-sm text-red-400">{listError}</p>}

        {visibleTeams.length === 0 ? (
          <p className="py-8 text-center text-[#9aa0b4]">
            {teams.length === 0 ? 'No teams yet. Be the first to start one.' : `No teams match "${search.trim()}".`}
          </p>
        ) : (
          <div className="rounded-2xl border border-white/5 overflow-hidden">
            {/* Column headings (wide screens only; on phones each team is a small block instead) */}
            <div aria-hidden="true" className="hidden sm:flex items-center gap-6 px-4 py-2.5 bg-white/[0.04] text-xs font-semibold uppercase tracking-[0.14em] text-[#9aa0b4]">
              <span className="w-56 shrink-0">Team</span>
              <span className="flex-1">Members</span>
              <span className="w-28 shrink-0">Spots</span>
              <span className="w-28 shrink-0" />
            </div>
            <ul className="divide-y divide-white/5">
              {visibleTeams.map((team) => {
                const isMine = team.id === myTeam?.id;
                const isFull = team.members.length >= MAX_TEAM_SIZE;
                const isLocked = !isTeamOpen(team);
                const joinKey = `join:${team.id}`;
                const action = isMine ? (
                  <span className="text-sm font-semibold text-[#fcd20f]">Your team</span>
                ) : !myTeam && canJoin ? (
                  <Button
                    size="sm"
                    className="w-full sm:w-auto"
                    variant={isFull || isLocked ? 'outline' : 'light'}
                    disabled={busy !== null || isFull || isLocked}
                    onClick={() => run(joinKey, () => joinTeam(me, team.id), setListError, "Couldn't join that team. Please try again.")}
                  >
                    {isLocked ? 'Locked' : isFull ? 'Full' : busy === joinKey ? 'Joining...' : 'Join team'}
                  </Button>
                ) : null;
                return (
                  <li
                    key={team.id}
                    className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 px-4 py-4 sm:flex sm:gap-6 ${
                      isMine ? 'bg-[#273f87]/40' : 'bg-white/[0.02] hover:bg-white/[0.04]'
                    }`}
                  >
                    <h3 className="col-start-1 row-start-1 min-w-0 truncate font-display text-lg font-semibold sm:order-1 sm:w-56 sm:shrink-0">
                      {teamDisplayName(team)}
                    </h3>
                    <p className="col-span-2 row-start-2 min-w-0 text-sm text-[#9aa0b4] sm:order-2 sm:flex-1 sm:truncate sm:text-[#f6f4ee]/85">
                      {team.members.length > 0
                        ? // Leader first and in gold; the rest in join order.
                          [...team.members]
                            .sort((x, y) => Number(y.uid === team.leaderUid) - Number(x.uid === team.leaderUid))
                            .map((member, index) => (
                              <React.Fragment key={member.uid}>
                                {index > 0 && ', '}
                                {member.uid === team.leaderUid ? (
                                  <span className="font-semibold text-[#d9b45a]">
                                    {member.name}
                                    <span className="sr-only"> (leader)</span>
                                  </span>
                                ) : (
                                  member.name
                                )}
                              </React.Fragment>
                            ))
                        : 'No members yet'}
                    </p>
                    <div className="col-start-2 row-start-1 justify-self-end sm:order-3 sm:w-28 sm:shrink-0">
                      <span
                        className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          isFull || isLocked ? 'bg-white/10 text-[#9aa0b4]' : 'bg-[#fcd20f]/15 text-[#fcd20f]'
                        }`}
                      >
                        {isLocked ? 'Locked · ' : ''}{team.members.length}/{MAX_TEAM_SIZE}
                        <span className="sm:hidden"> spots</span>
                      </span>
                    </div>
                    <div className={`col-span-2 row-start-3 mt-2 sm:order-4 sm:mt-0 sm:w-28 sm:shrink-0 sm:text-right ${action ? '' : 'hidden sm:block'}`}>
                      {action}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
};

export default TeamSection;
