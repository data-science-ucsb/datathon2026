import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, deleteDoc, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import toast, { Toaster } from 'react-hot-toast';
import { ClipLoader } from 'react-spinners';
import { nanoid } from 'nanoid';
import { db } from '../firebase/config';
import { CURRENT_EVENT_YEAR, registrationsCollection, teamsCollection } from '../firebase/eventYear';
import { TeamError, addToTeam, createOrganizerTeam, nextGenericTeamName, removeFromTeam } from '../firebase/teams';
import { useAuth } from '../contexts/AuthContext';
import OrganizerDashboardHeader from '../components/dashboard/OrganizerDashboardHeader';
import OrganizerStatsOverview from '../components/dashboard/OrganizerStatsOverview';
import OrganizerRegistrationsSection from '../components/dashboard/OrganizerRegistrationsSection';
import OrganizerTeamsSandbox from '../components/dashboard/OrganizerTeamsSandbox';
import OrganizerRegistrationModal from '../components/dashboard/OrganizerRegistrationModal';
import type { Registration, Team, TeamMember } from '../components/dashboard/OrganizerDashboardTypes';

interface OrganizerDashboardProps {
  registrations: Registration[];
  selectedYear: number;
  onYearChange: (year: number) => void;
}

const ITEMS_PER_PAGE = 10;

const OrganizerDashboard: React.FC<OrganizerDashboardProps> = ({ registrations, selectedYear, onYearChange }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedRegistration, setSelectedRegistration] = useState<Registration | null>(null);
  const [isTableExpanded, setIsTableExpanded] = useState(false);
  const [isTeamsSandboxExpanded, setIsTeamsSandboxExpanded] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [localCheckInStatus, setLocalCheckInStatus] = useState<Record<string, boolean>>({});
  const [loadingCheckIn, setLoadingCheckIn] = useState<Record<string, boolean>>({});

  const [teams, setTeams] = useState<Team[]>([]);
  const [isCreatingTeam, setIsCreatingTeam] = useState(false);
  const [selectedTeamId, setSelectedTeamId] = useState<string | null>(null);
  const [memberSearchTerm, setMemberSearchTerm] = useState('');
  const [showMemberSearch, setShowMemberSearch] = useState(false);
  const [loadingTeams, setLoadingTeams] = useState(true);

  const { logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, teamsCollection(selectedYear)), (snapshot) => {
      const teamsData: Team[] = [];
      snapshot.forEach((teamDoc) => {
        teamsData.push({
          id: teamDoc.id,
          ...teamDoc.data()
        } as Team);
      });

      teamsData.sort((a, b) => (a.teamNumber || 0) - (b.teamNumber || 0));
      setTeams(teamsData);
      setLoadingTeams(false);
    });

    return () => unsubscribe();
  }, [selectedYear]);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterStatus, selectedYear]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to logout', error);
    }
  };

  const handleCheckInToggle = async (
    uid: string,
    currentStatus: boolean,
    event: React.MouseEvent | React.ChangeEvent
  ) => {
    event.stopPropagation();

    const newStatus = !currentStatus;

    try {
      setLoadingCheckIn((previous) => ({ ...previous, [uid]: true }));

      await updateDoc(doc(db, registrationsCollection(selectedYear), uid), {
        isCheckedIn: newStatus
      });

      await new Promise((resolve) => setTimeout(resolve, 500));

      setLocalCheckInStatus((previous) => ({
        ...previous,
        [uid]: newStatus
      }));

      if (newStatus) {
        toast.success('Checked in!', { duration: 1500 });
      }
    } catch (error) {
      console.error('Error toggling check-in:', error);
      toast.error('Failed to update check-in status');
    } finally {
      setLoadingCheckIn((previous) => ({ ...previous, [uid]: false }));
    }
  };

  const getNextTeamNumber = (): number => {
    if (teams.length === 0) return 1;
    const maxNumber = Math.max(...teams.map((t) => t.teamNumber || 0));
    return maxNumber + 1;
  };

  const handleCreateTeam = async () => {
    try {
      setIsCreatingTeam(true);
      const teamNumber = getNextTeamNumber();
      if (selectedYear === CURRENT_EVENT_YEAR) {
        // Same storage as student teams: short code as the doc id, a "Team N" name, marked organizer-made.
        const teamName = nextGenericTeamName(teams);
        const teamCode = await createOrganizerTeam(teamName, teamNumber);
        toast.success(`${teamName} created! Code: ${teamCode}`);
        return;
      }
      // Older years keep their original shape.
      const teamCode = nanoid(6).toUpperCase();
      await addDoc(collection(db, teamsCollection(selectedYear)), {
        teamNumber: teamNumber,
        teamCode: teamCode,
        members: [],
        eventYear: selectedYear,
        createdAt: new Date().toISOString()
      });
      toast.success(`Team created! Code: ${teamCode}`);
    } catch (error) {
      console.error('Error creating team:', error);
      toast.error('Failed to create team');
    } finally {
      setIsCreatingTeam(false);
    }
  };

  const handleDeleteTeam = async (teamId: string) => {
    if (!confirm('Are you sure you want to delete this team?')) return;

    try {
      await deleteDoc(doc(db, teamsCollection(selectedYear), teamId));
      if (selectedTeamId === teamId) setSelectedTeamId(null);
      toast.success('Team deleted!');
    } catch (error) {
      console.error('Error deleting team:', error);
      toast.error('Failed to delete team');
    }
  };

  const handleAddMember = async (teamId: string, member: Registration) => {
    const team = teams.find((candidate) => candidate.id === teamId);
    if (!team) return;

    if (team.members.some((teamMember) => teamMember.uid === member.uid)) {
      toast.error('Member already in this team');
      return;
    }

    const existingTeam = teams.find((candidate) =>
      candidate.members.some((teamMember) => teamMember.uid === member.uid)
    );
    if (existingTeam) {
      toast.error(`${member.name || member.email} is already in team ${existingTeam.teamCode}`);
      return;
    }

    try {
      const newMember: TeamMember = {
        uid: member.uid,
        name: member.name || 'Unknown',
        email: member.email
      };

      if (selectedYear === CURRENT_EVENT_YEAR) {
        // Same transaction students use: works on the latest team, keeps memberUids in step, and makes the
        // first member the leader if the team has none. Organizers can add past the size limit and to locked teams.
        await addToTeam(teamId, newMember, { byOrganizer: true });
      } else {
        await updateDoc(doc(db, teamsCollection(selectedYear), teamId), {
          members: [...team.members, newMember]
        });
      }

      setMemberSearchTerm('');
      setShowMemberSearch(false);
      toast.success(`Added ${member.name || member.email} to ${team.teamCode}!`);
    } catch (error) {
      console.error('Error adding member:', error);
      toast.error(error instanceof TeamError ? error.message : 'Failed to add member');
    }
  };

  const handleRemoveMember = async (teamId: string, memberUid: string) => {
    const team = teams.find((candidate) => candidate.id === teamId);
    if (!team) return;

    try {
      if (selectedYear === CURRENT_EVENT_YEAR) {
        // Same transaction students use: removing the leader hands the lead to the next member in join order,
        // and removing the last person leaves the (now leaderless) team in place.
        await removeFromTeam(teamId, memberUid, { keepEmpty: true });
      } else {
        await updateDoc(doc(db, teamsCollection(selectedYear), teamId), {
          members: team.members.filter((member) => member.uid !== memberUid)
        });
      }
      toast.success('Member removed!');
    } catch (error) {
      console.error('Error removing member:', error);
      toast.error('Failed to remove member');
    }
  };

  const assignedMemberUids = useMemo(() => {
    const uids = new Set<string>();
    teams.forEach((team) => {
      team.members.forEach((member) => {
        uids.add(member.uid);
      });
    });
    return uids;
  }, [teams]);

  const availableMembers = useMemo(() => {
    return registrations.filter((registration) => {
      const isCheckedIn = localCheckInStatus[registration.uid] ?? registration.isCheckedIn ?? false;
      const normalizedSearch = memberSearchTerm.toLowerCase();
      const matchesSearch =
        memberSearchTerm.trim() === ''
        || (registration.name || '').toLowerCase().includes(normalizedSearch)
        || registration.email.toLowerCase().includes(normalizedSearch);

      return isCheckedIn && matchesSearch && !assignedMemberUids.has(registration.uid);
    });
  }, [registrations, memberSearchTerm, localCheckInStatus, assignedMemberUids]);

  const stats = useMemo(() => {
    const totalAccounts = registrations.length;
    const completedApplications = registrations.filter((registration) => registration.applicationCompleted).length;
    const incompleteApplications = totalAccounts - completedApplications;

    const checkedIn = registrations.filter((registration) => {
      const localStatus = localCheckInStatus[registration.uid];
      return localStatus !== undefined ? localStatus : registration.isCheckedIn;
    }).length;

    const submitted = registrations.filter((registration) => registration.status === 'submitted').length;
    const waitlisted = registrations.filter((registration) => registration.status === 'waitlisted').length;
    const rejected = registrations.filter((registration) => registration.status === 'rejected').length;
    const organizers = registrations.filter((registration) => registration.role === 'organizer').length;
    const students = registrations.filter((registration) => registration.role === 'student').length;
    const hasTeam = registrations.filter((registration) => registration.hasTeam === 'yes').length;
    const lookingForTeam = registrations.filter((registration) => registration.hasTeam === 'no').length;

    const completedRegistrations = registrations.filter((registration) => registration.applicationCompleted);
    const avgHackathonExp = completedRegistrations.length > 0
      ? (
          completedRegistrations.reduce(
            (sum, registration) => sum + (registration.hackathonExperience || 0),
            0
          ) / completedRegistrations.length
        ).toFixed(1)
      : '0';
    const avgCodingExp = completedRegistrations.length > 0
      ? (
          completedRegistrations.reduce(
            (sum, registration) => sum + (registration.codingExperience || 0),
            0
          ) / completedRegistrations.length
        ).toFixed(1)
      : '0';

    return {
      totalAccounts,
      completedApplications,
      incompleteApplications,
      checkedIn,
      accepted: registrations.filter((registration) => registration.status === 'accepted').length,
      submitted,
      waitlisted,
      rejected,
      organizers,
      students,
      hasTeam,
      lookingForTeam,
      avgHackathonExp,
      avgCodingExp,
      completionRate: totalAccounts > 0 ? ((completedApplications / totalAccounts) * 100).toFixed(0) : '0'
    };
  }, [registrations, localCheckInStatus]);

  const filteredRegistrations = useMemo(() => {
    return registrations.filter((registration) => {
      const normalizedSearch = searchTerm.toLowerCase();
      const matchesSearch =
        (registration.name || '').toLowerCase().includes(normalizedSearch)
        || registration.email.toLowerCase().includes(normalizedSearch)
        || (registration.school || '').toLowerCase().includes(normalizedSearch);
      const matchesStatus = filterStatus === 'all' || registration.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [registrations, searchTerm, filterStatus]);

  const totalPages = Math.ceil(filteredRegistrations.length / ITEMS_PER_PAGE);
  const paginatedRegistrations = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredRegistrations.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredRegistrations, currentPage]);

  const exportToCSV = () => {
    const headers = [
      'Name',
      'Email',
      'School',
      'Year',
      'Major',
      'Phone',
      'Text Opt-In',
      'Dietary Restrictions',
      'Has Team',
      'Hackathon Experience',
      'Coding Experience',
      'Heard From',
      'Status',
      'Role',
      'Created At'
    ];

    const rows = filteredRegistrations.map((registration) => [
      registration.name || '',
      registration.email || '',
      registration.school || '',
      registration.year || '',
      registration.major || '',
      registration.phone || '',
      registration.smsOptIn ? 'Yes' : 'No',
      registration.dietaryRestrictions || '',
      registration.hasTeam || '',
      registration.hackathonExperience || '',
      registration.codingExperience || '',
      registration.heardFrom || '',
      registration.status,
      registration.role,
      new Date(registration.createdAt).toLocaleDateString()
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `registrations-${selectedYear}-${new Date().toISOString().split('T')[0]}.csv`;
    anchor.click();
  };

  const exportTeamsToCSV = () => {
    const headers = [
      'Team Number',
      'Team Code',
      'Team Name',
      'Leader',
      'Member Count',
      'Member Names',
      'Member Emails',
      'Member Phones',
      'Created At'
    ];

    const rows = teams.map((team) => {
      // Get phone numbers from registrations for each team member
      const memberPhones = team.members.map((m) => {
        const registration = registrations.find((r) => r.uid === m.uid);
        return registration?.phone || 'N/A';
      });

      return [
        team.teamNumber || '',
        team.teamCode,
        team.teamName || '',
        team.members.find((m) => m.uid === team.leaderUid)?.name || '',
        team.members.length,
        team.members.map((m) => m.name).join('; '),
        team.members.map((m) => m.email).join('; '),
        memberPhones.join('; '),
        new Date(team.createdAt).toLocaleDateString()
      ];
    });

    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.map((cell) => `"${cell}"`).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `teams-${selectedYear}-${new Date().toISOString().split('T')[0]}.csv`;
    anchor.click();
  };

  const renderCheckInBox = (registration: Registration) => {
    const isLoading = loadingCheckIn[registration.uid];
    const isChecked = localCheckInStatus[registration.uid] ?? registration.isCheckedIn ?? false;

    return (
      <div
        onClick={(event) => {
          if (!isLoading) {
            handleCheckInToggle(registration.uid, isChecked, event);
          }
        }}
        className={`w-6 h-6 rounded border-2 flex items-center justify-center cursor-pointer transition-all duration-200 ${
          isLoading
            ? 'border-[#8fa8f0] bg-[#273f87]/40'
            : isChecked
              ? 'border-green-500 bg-green-500'
              : 'border-[#5b6070] bg-[#232b4d] hover:border-[#9aa0b4]'
        }`}
      >
        {isLoading ? (
          <ClipLoader size={14} color="#60a5fa" />
        ) : isChecked ? (
          <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        ) : null}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#151a2d] font-text text-[#f6f4ee] pt-28 px-5 sm:px-8 pb-16">
      <Toaster position="top-center" />
      <div className="max-w-[1248px] mx-auto">
        <OrganizerDashboardHeader
          onLogout={handleLogout}
          selectedYear={selectedYear}
          onYearChange={onYearChange}
        />

        <OrganizerStatsOverview stats={stats} />

        <OrganizerRegistrationsSection
          isExpanded={isTableExpanded}
          onToggle={() => setIsTableExpanded(!isTableExpanded)}
          searchTerm={searchTerm}
          onSearchTermChange={setSearchTerm}
          filterStatus={filterStatus}
          onFilterStatusChange={setFilterStatus}
          filteredRegistrations={filteredRegistrations}
          paginatedRegistrations={paginatedRegistrations}
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          onExportCSV={exportToCSV}
          onViewDetails={setSelectedRegistration}
          renderCheckInBox={renderCheckInBox}
        />

        <OrganizerTeamsSandbox
          isExpanded={isTeamsSandboxExpanded}
          onToggle={() => setIsTeamsSandboxExpanded(!isTeamsSandboxExpanded)}
          teams={teams}
          assignedMemberCount={assignedMemberUids.size}
          loadingTeams={loadingTeams}
          selectedTeamId={selectedTeamId}
          onTeamSelect={setSelectedTeamId}
          onDeleteTeam={handleDeleteTeam}
          onRemoveMember={handleRemoveMember}
          onAddMember={handleAddMember}
          onCreateTeam={handleCreateTeam}
          isCreatingTeam={isCreatingTeam}
          memberSearchTerm={memberSearchTerm}
          onMemberSearchTermChange={setMemberSearchTerm}
          showMemberSearch={showMemberSearch}
          onShowMemberSearchChange={setShowMemberSearch}
          availableMembers={availableMembers}
          onExportCSV={exportTeamsToCSV}
        />
      </div>

      <OrganizerRegistrationModal
        registration={selectedRegistration}
        onClose={() => setSelectedRegistration(null)}
      />
    </div>
  );
};

export default OrganizerDashboard;
