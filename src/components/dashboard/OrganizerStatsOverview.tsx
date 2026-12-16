import React from 'react';
import type { OrganizerStats } from './OrganizerDashboardTypes';

interface OrganizerStatsOverviewProps {
  stats: OrganizerStats;
}

const OrganizerStatsOverview: React.FC<OrganizerStatsOverviewProps> = ({ stats }) => {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-[#273f87] border border-[#3a56a8] rounded-3xl p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-white/70">Total accounts</p>
            <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
          </div>
          <p className="font-display text-4xl font-semibold text-white">{stats.totalAccounts}</p>
        </div>

        <div className="bg-[#1c2340] border border-white/10 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-[#9aa0b4]">Completed apps</p>
            <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p className="font-display text-4xl font-semibold text-white">{stats.completedApplications}</p>
          <p className="text-xs text-[#7d849b] mt-1">{stats.completionRate}% completion rate</p>
        </div>

        <div className="bg-[#1c2340] border border-white/10 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-[#9aa0b4]">Incomplete apps</p>
            <div className="w-10 h-10 bg-[#fcd20f]/15 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-[#fcd20f]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p className="font-display text-4xl font-semibold text-white">{stats.incompleteApplications}</p>
        </div>

        <div className="bg-[#1c2340] border border-white/10 rounded-3xl p-6">
          <div className="flex items-center justify-between mb-2">
            <p className="text-sm text-[#9aa0b4]">Checked in</p>
            <div className="w-10 h-10 bg-[#fcd20f]/15 rounded-full flex items-center justify-center">
              <svg className="w-5 h-5 text-[#fcd20f]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
          </div>
          <p className="font-display text-4xl font-semibold text-white">{stats.checkedIn}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-[#1c2340] border border-white/10 rounded-3xl p-6">
          <h3 className="font-display text-lg font-semibold tracking-tight mb-4">Roles</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[#9aa0b4]">Students</span>
              <span className="font-bold text-[#8fa8f0]">{stats.students}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#9aa0b4]">Organizers</span>
              <span className="font-bold text-[#fcd20f]">{stats.organizers}</span>
            </div>
            <div className="pt-2 border-t border-white/10">
              <p className="text-sm text-[#7d849b]">Ratio: {stats.students}:{stats.organizers}</p>
            </div>
          </div>
        </div>

        <div className="bg-[#1c2340] border border-white/10 rounded-3xl p-6">
          <h3 className="font-display text-lg font-semibold tracking-tight mb-4">Team status</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[#9aa0b4]">Has a team</span>
              <span className="font-bold text-green-400">{stats.hasTeam}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#9aa0b4]">Looking for a team</span>
              <span className="font-bold text-[#fcd20f]">{stats.lookingForTeam}</span>
            </div>
          </div>
        </div>

        <div className="bg-[#1c2340] border border-white/10 rounded-3xl p-6">
          <h3 className="font-display text-lg font-semibold tracking-tight mb-4">Average experience</h3>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-[#9aa0b4]">Hackathon</span>
              <span className="font-bold text-[#8fa8f0]">{stats.avgHackathonExp}/5</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#9aa0b4]">Coding</span>
              <span className="font-bold text-green-400">{stats.avgCodingExp}/5</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-[#1c2340] border border-white/10 rounded-3xl p-6 mb-6">
        <h3 className="font-display text-lg font-semibold tracking-tight mb-4">Application status</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="font-display text-3xl font-semibold text-[#8fa8f0]">{stats.submitted}</p>
            <p className="text-sm text-[#7d849b]">Submitted</p>
          </div>
          <div className="text-center">
            <p className="font-display text-3xl font-semibold text-green-400">{stats.accepted}</p>
            <p className="text-sm text-[#7d849b]">Accepted</p>
          </div>
          <div className="text-center">
            <p className="font-display text-3xl font-semibold text-[#fcd20f]">{stats.waitlisted}</p>
            <p className="text-sm text-[#7d849b]">Waitlisted</p>
          </div>
          <div className="text-center">
            <p className="font-display text-3xl font-semibold text-red-400">{stats.rejected}</p>
            <p className="text-sm text-[#7d849b]">Rejected</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default OrganizerStatsOverview;
