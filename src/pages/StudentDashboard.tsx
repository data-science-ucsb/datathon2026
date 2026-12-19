import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, deleteField, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';
import { registrationsCollection, teamsCollection } from '../firebase/eventYear';
import { useAuth } from '../contexts/AuthContext';
import ApplicationForm from '../components/ApplicationForm';
import { Button } from '../components/ui/button';
import { CURRENT_EVENT_YEAR } from '../firebase/eventYear';
import RegistrationCard from '../components/dashboard/RegistrationCard';
import RegistrationModal from '../components/dashboard/RegistrationModal';
import StudentResources from '../components/dashboard/StudentResources';
import TeamSection from '../components/dashboard/TeamSection';
import { leaveAllTeams, teamDisplayName, type Team } from '../firebase/teams';

interface Registration {
  uid: string;
  email: string;
  name?: string;
  school?: string;
  year?: string;
  major?: string;
  phone?: string | null;
  smsOptIn?: boolean;
  dietaryRestrictions?: string;
  hasTeam?: string;
  hackathonExperience?: number;
  codingExperience?: number;
  heardFrom?: string;
  status: string;
  role: string;
  createdAt: string;
  emailVerified: boolean;
  applicationCompleted: boolean;
  isCheckedIn?: boolean;
}

interface StudentDashboardProps {
  userRegistration: Registration;
  currentUserId: string;
  onRefresh: () => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ userRegistration, currentUserId, onRefresh }) => {
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [teams, setTeams] = useState<Team[]>([]);
  const [tab, setTab] = useState<'application' | 'team' | 'event'>('application');
  const [confirmingUnsubmit, setConfirmingUnsubmit] = useState(false);
  const [unsubmitting, setUnsubmitting] = useState(false);
  const [unsubmitError, setUnsubmitError] = useState('');
  const { logout } = useAuth();
  const navigate = useNavigate();

  const isCheckedIn = userRegistration?.isCheckedIn ?? false;
  const applicationDone = userRegistration?.applicationCompleted ?? false;

  // Every student sees this year's teams so they can browse them; an organizer can also put them on one.
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, teamsCollection()),
      (snapshot) => {
        // Fill in defaults so a hand-made or half-written team doc can't crash the page.
        const list = snapshot.docs.map((teamDoc) => {
          const data = teamDoc.data();
          return {
            ...data,
            id: teamDoc.id,
            teamCode: data.teamCode ?? teamDoc.id,
            createdAt: data.createdAt ?? '',
            members: Array.isArray(data.members)
              ? data.members.map((member: Partial<Team['members'][number]>) => ({
                  uid: member?.uid ?? '',
                  name: member?.name || 'Unknown',
                  email: member?.email ?? '',
                }))
              : [],
          } as Team;
        });
        list.sort((a, b) => (a.teamNumber || 0) - (b.teamNumber || 0) || a.createdAt.localeCompare(b.createdAt));
        setTeams(list);
      },
      (error) => console.error('Error loading teams:', error)
    );
    return () => unsubscribe();
  }, []);

  const userTeam = teams.find((team) => team.members?.some((member) => member.uid === currentUserId)) ?? null;
  const nextTeamNumber = teams.reduce((max, team) => Math.max(max, team.teamNumber || 0), 0) + 1;

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to logout', error);
    }
  };

  // Only before an organizer has made a decision or checked them in.
  const canUnsubmit = applicationDone && userRegistration.status === 'submitted' && !isCheckedIn;

  // Puts the registration back to how it was before submitting. The answers stay as a draft.
  // Being on a team needs a submitted application, so they leave their team first (lead passes on as usual).
  const handleUnsubmit = async () => {
    setUnsubmitting(true);
    setUnsubmitError('');
    try {
      await leaveAllTeams(currentUserId);
      await updateDoc(doc(db, registrationsCollection(), currentUserId), {
        status: 'incomplete',
        applicationCompleted: false,
        applicationSubmittedAt: deleteField(),
      });
      setConfirmingUnsubmit(false);
    } catch (error) {
      console.error('Failed to unsubmit application', error);
      setUnsubmitError("Couldn't unsubmit your application. Please try again.");
    } finally {
      setUnsubmitting(false);
    }
  };
  const firstName = userRegistration?.name?.trim().split(/\s+/)[0];

  const steps = [
    { label: 'Create your account', done: true },
    { label: 'Submit your application', done: applicationDone },
    { label: 'Join a team', done: !!userTeam },
    { label: 'Check in at the event', done: applicationDone && isCheckedIn },
  ];
  const currentStep = steps.findIndex((step) => !step.done);

  const tabs = [
    { id: 'application' as const, label: 'Application' },
    { id: 'team' as const, label: 'My team' },
    ...(isCheckedIn ? [{ id: 'event' as const, label: 'Event' }] : []),
  ];
  // Falls back if the event tab goes away (e.g. an organizer undoes a check-in).
  const activeTab = tabs.some((item) => item.id === tab) ? tab : 'application';

  if (showApplicationForm) {
    return (
      <div className="min-h-screen bg-[#151a2d] font-text text-[#f6f4ee] pt-28 px-5 sm:px-8 pb-16">
        <div className="max-w-4xl mx-auto">
          <ApplicationForm
            uid={currentUserId}
            onComplete={() => {
              setShowApplicationForm(false);
              onRefresh();
            }}
            onExit={() => {
              setShowApplicationForm(false);
              onRefresh();
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#151a2d] font-text text-[#f6f4ee] pt-28 px-5 sm:px-8 pb-16">
      <div className="max-w-[1248px] mx-auto">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-end gap-6 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#fcd20f] mb-3">UCSB Datathon {CURRENT_EVENT_YEAR}</p>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight">
              {firstName ? `Hi, ${firstName}` : 'Your dashboard'}
            </h1>
          </div>
          <Button variant="outline" onClick={handleLogout}>Log out</Button>
        </div>

        {/* Progress */}
        <section aria-label="Your progress" className="rounded-3xl bg-[#f6f4ee] text-[#151a2d] p-6 sm:p-8 mb-6">
          <ol className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-5">
            {steps.map((step, index) => {
              const isCurrent = index === currentStep;
              return (
                <li key={step.label} className="flex items-center gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${
                      step.done
                        ? 'bg-[#273f87] text-white'
                        : isCurrent
                          ? 'bg-[#fcd20f] text-[#151a2d] ring-4 ring-[#fcd20f]/30'
                          : 'border border-[#151a2d]/20 text-[#5b6070]'
                    }`}
                  >
                    {step.done ? (
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      index + 1
                    )}
                  </span>
                  <span className={`text-sm font-medium ${step.done || isCurrent ? 'text-[#151a2d]' : 'text-[#5b6070]'}`}>
                    {step.label}
                    <span className="sr-only">{step.done ? ' (done)' : isCurrent ? ' (next)' : ''}</span>
                  </span>
                </li>
              );
            })}
          </ol>
        </section>

        {/* Tabs */}
        <div role="tablist" aria-label="Dashboard sections" className="flex flex-wrap gap-2 mb-6">
          {tabs.map((item) => (
            <button
              key={item.id}
              role="tab"
              id={`tab-${item.id}`}
              aria-selected={activeTab === item.id}
              aria-controls={`panel-${item.id}`}
              onClick={() => setTab(item.id)}
              className={`h-11 px-5 rounded-full text-[15px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fcd20f] ${
                activeTab === item.id
                  ? 'bg-[#f6f4ee] text-[#151a2d]'
                  : 'border border-[#f6f4ee]/20 text-[#f6f4ee] hover:border-[#f6f4ee]/45 hover:bg-[#f6f4ee]/[0.06]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`}>
          {activeTab === 'application' && (
            <div className="space-y-6">
              <section className="rounded-3xl bg-[#f6f4ee] text-[#151a2d] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                {!applicationDone ? (
                  <>
                    <div>
                      <h2 className="font-display text-2xl font-semibold tracking-tight">Finish your application</h2>
                      <p className="mt-1 text-[#5b6070]">About 5 minutes, and you can save and finish later. Once it's in, you can join a team.</p>
                    </div>
                    <Button
                      onClick={() => setShowApplicationForm(true)}
                      className="bg-[#151a2d] text-[#f6f4ee] hover:bg-[#273f87] shadow-none focus-visible:ring-offset-[#f6f4ee]"
                    >
                      Complete your application
                    </Button>
                  </>
                ) : isCheckedIn ? (
                  <div>
                    <h2 className="font-display text-2xl font-semibold tracking-tight">You're checked in</h2>
                    <p className="mt-1 text-[#5b6070]">
                      {userTeam
                        ? `You're on ${teamDisplayName(userTeam)}. Tracks and the schedule are in the Event tab.`
                        : 'Join a team in My team. Tracks and the schedule are in the Event tab.'}
                    </p>
                  </div>
                ) : (
                  <>
                    <div>
                      <h2 className="font-display text-2xl font-semibold tracking-tight">You're registered</h2>
                      {/* overflow-wrap:anywhere lets a long email break instead of widening the page on phones */}
                      <p className="mt-1 text-[#5b6070] [overflow-wrap:anywhere]">
                        {userTeam
                          ? `You're on ${teamDisplayName(userTeam)}. On event day, check in with ${userRegistration.email}.`
                          : `Next, join or start a team. On event day, check in with ${userRegistration.email}.`}
                      </p>
                    </div>
                    {!userTeam && (
                      <Button
                        onClick={() => setTab('team')}
                        className="bg-[#151a2d] text-[#f6f4ee] hover:bg-[#273f87] shadow-none focus-visible:ring-offset-[#f6f4ee]"
                      >
                        Find a team
                      </Button>
                    )}
                  </>
                )}
              </section>

              {applicationDone && (
                <RegistrationCard
                  registration={userRegistration}
                  onViewDetails={() => setSelectedRegistration(userRegistration)}
                  actions={
                    canUnsubmit && !confirmingUnsubmit ? (
                      <Button variant="outline" size="sm" onClick={() => setConfirmingUnsubmit(true)}>
                        Unsubmit
                      </Button>
                    ) : null
                  }
                  notice={
                    confirmingUnsubmit && canUnsubmit ? (
                      <div className="px-6 sm:px-8 py-5 border-b border-white/10 bg-white/[0.03] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="font-medium">Unsubmit your application?</p>
                          <p className="mt-1 text-sm text-[#9aa0b4]">
                            You'll need to submit again to take part. Your answers stay saved.
                            {userTeam && ` You'll also leave ${teamDisplayName(userTeam)}.`}
                          </p>
                          {unsubmitError && <p role="alert" className="mt-2 text-sm text-red-400">{unsubmitError}</p>}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={unsubmitting}
                            onClick={() => {
                              setConfirmingUnsubmit(false);
                              setUnsubmitError('');
                            }}
                          >
                            Keep it submitted
                          </Button>
                          <Button variant="light" size="sm" disabled={unsubmitting} onClick={handleUnsubmit}>
                            {unsubmitting ? 'Unsubmitting...' : 'Yes, unsubmit'}
                          </Button>
                        </div>
                      </div>
                    ) : null
                  }
                />
              )}
            </div>
          )}

          {activeTab === 'team' && (
            <TeamSection
              me={{ uid: currentUserId, name: userRegistration.name || 'Unknown', email: userRegistration.email }}
              myTeam={userTeam}
              teams={teams}
              canJoin={applicationDone}
              nextTeamNumber={nextTeamNumber}
            />
          )}

          {activeTab === 'event' && <StudentResources />}
        </div>
      </div>

      {selectedRegistration && (
        <RegistrationModal
          registration={selectedRegistration}
          onClose={() => setSelectedRegistration(null)}
        />
      )}
    </div>
  );
};

export default StudentDashboard;