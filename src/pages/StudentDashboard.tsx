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

interface TeamMember {
  uid: string;
  name: string;
  email: string;
}

interface Team {
  id: string;
  teamNumber: number;
  teamCode: string;
  members: TeamMember[];
  createdAt: string;
}

interface StudentDashboardProps {
  userRegistration: Registration;
  currentUserId: string;
  onRefresh: () => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({ userRegistration, currentUserId, onRefresh }) => {
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);
  const [showApplicationForm, setShowApplicationForm] = useState(false);
  const [userTeam, setUserTeam] = useState<Team | null>(null);
  const [confirmingUnsubmit, setConfirmingUnsubmit] = useState(false);
  const [unsubmitting, setUnsubmitting] = useState(false);
  const [unsubmitError, setUnsubmitError] = useState('');
  const { logout } = useAuth();
  const navigate = useNavigate();

  const isCheckedIn = userRegistration?.isCheckedIn ?? false;

  // Listen for team assignment
  useEffect(() => {
    if (!currentUserId || !isCheckedIn) {
      setUserTeam(null);
      return;
    }

    const unsubscribe = onSnapshot(collection(db, teamsCollection()), (snapshot) => {
      let foundTeam: Team | null = null;
      snapshot.forEach((teamDoc) => {
        const teamData = teamDoc.data() as Omit<Team, 'id'> & { eventYear?: number };
        if (teamData.members?.some((member) => member.uid === currentUserId)) {
          foundTeam = {
            id: teamDoc.id,
            ...teamData
          } as Team;
        }
      });
      setUserTeam(foundTeam);
    });

    return () => unsubscribe();
  }, [currentUserId, isCheckedIn]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to logout', error);
    }
  };

  const applicationDone = userRegistration?.applicationCompleted ?? false;
  // Only before an organizer has made a decision or checked them in.
  const canUnsubmit = applicationDone && userRegistration.status === 'submitted' && !isCheckedIn;

  // Puts the registration back to how it was before submitting. The answers stay as a draft.
  const handleUnsubmit = async () => {
    setUnsubmitting(true);
    setUnsubmitError('');
    try {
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
    { label: 'Check in at the event', done: applicationDone && isCheckedIn },
    { label: 'Join a team', done: applicationDone && isCheckedIn && !!userTeam },
  ];
  const currentStep = steps.findIndex((step) => !step.done);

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
            <p className="mt-3 text-[#9aa0b4]">Your registration, check-in and team, all in one place.</p>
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

          <div className="mt-8 pt-6 border-t border-[#151a2d]/10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            {!applicationDone ? (
              <>
                <div>
                  <h2 className="font-display text-2xl font-semibold tracking-tight">Finish your application</h2>
                  <p className="mt-1 text-[#5b6070]">It takes about five minutes, and you can save and come back.</p>
                </div>
                <Button
                  onClick={() => setShowApplicationForm(true)}
                  className="bg-[#151a2d] text-[#f6f4ee] hover:bg-[#273f87] shadow-none focus-visible:ring-offset-[#f6f4ee]"
                >
                  Complete your application
                </Button>
              </>
            ) : !isCheckedIn ? (
              confirmingUnsubmit ? (
                <>
                  <div>
                    <h2 className="font-display text-2xl font-semibold tracking-tight">Unsubmit your application?</h2>
                    <p className="mt-1 text-[#5b6070]">
                      You won't be registered until you submit again. Your answers stay saved so you can edit them.
                    </p>
                    {unsubmitError && <p role="alert" className="mt-2 text-sm text-red-700">{unsubmitError}</p>}
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    <Button
                      variant="outline"
                      onClick={() => {
                        setConfirmingUnsubmit(false);
                        setUnsubmitError('');
                      }}
                      disabled={unsubmitting}
                      className="border-[#151a2d]/20 text-[#151a2d] hover:border-[#151a2d]/40 hover:bg-[#151a2d]/5 focus-visible:ring-offset-[#f6f4ee]"
                    >
                      Keep it submitted
                    </Button>
                    <Button
                      onClick={handleUnsubmit}
                      disabled={unsubmitting}
                      className="bg-[#151a2d] text-[#f6f4ee] hover:bg-[#273f87] shadow-none focus-visible:ring-offset-[#f6f4ee]"
                    >
                      {unsubmitting ? 'Unsubmitting...' : 'Yes, unsubmit'}
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <h2 className="font-display text-2xl font-semibold tracking-tight">You're registered</h2>
                    <p className="mt-1 text-[#5b6070]">Check in at the front desk on event day with {userRegistration.email}.</p>
                  </div>
                  <div className="flex flex-col gap-3 sm:flex-row">
                    {canUnsubmit && (
                      <Button
                        variant="outline"
                        onClick={() => setConfirmingUnsubmit(true)}
                        className="border-[#151a2d]/20 text-[#151a2d] hover:border-[#151a2d]/40 hover:bg-[#151a2d]/5 focus-visible:ring-offset-[#f6f4ee]"
                      >
                        Unsubmit
                      </Button>
                    )}
                    <Button
                      onClick={() => setSelectedRegistration(userRegistration)}
                      className="bg-[#151a2d] text-[#f6f4ee] hover:bg-[#273f87] shadow-none focus-visible:ring-offset-[#f6f4ee]"
                    >
                      View my application
                    </Button>
                  </div>
                </>
              )
            ) : !userTeam ? (
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight">You're checked in</h2>
                <p className="mt-1 text-[#5b6070]">An organizer will put you on a team soon. It will show up here.</p>
              </div>
            ) : (
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight">You're on team {userTeam.teamCode}</h2>
                <p className="mt-1 text-[#5b6070]">Pick a track below and start building. Good luck!</p>
              </div>
            )}
          </div>
        </section>

        {applicationDone && (
          isCheckedIn ? (
            <div className="space-y-6">
              {userTeam && (
                <section className="rounded-3xl bg-[#1c2340] border border-white/10 p-6 sm:p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-3 mb-6">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9aa0b4] mb-2">Team {userTeam.teamNumber}</p>
                      <h2 className="font-display text-3xl font-semibold tracking-tight">
                        Team code <span className="text-[#fcd20f]">{userTeam.teamCode}</span>
                      </h2>
                    </div>
                    <p className="text-sm text-[#9aa0b4]">
                      {userTeam.members.length} member{userTeam.members.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {userTeam.members.map((member) => {
                      const isYou = member.uid === currentUserId;
                      return (
                        <li
                          key={member.uid}
                          className={`flex items-center gap-3 rounded-2xl p-3 ${
                            isYou ? 'bg-[#273f87]/50 border border-[#3a56a8]' : 'bg-white/[0.04] border border-white/5'
                          }`}
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f6f4ee] text-[#151a2d] font-display font-semibold">
                            {member.name.charAt(0).toUpperCase()}
                          </span>
                          <span className="min-w-0">
                            <span className="block truncate font-medium">
                              {member.name}
                              {isYou && <span className="ml-2 text-xs font-semibold text-[#fcd20f]">You</span>}
                            </span>
                            <span className="block truncate text-sm text-[#9aa0b4]">{member.email}</span>
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}
              <StudentResources />
            </div>
          ) : (
            <RegistrationCard
              registration={userRegistration}
              onViewDetails={() => setSelectedRegistration(userRegistration)}
            />
          )
        )}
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