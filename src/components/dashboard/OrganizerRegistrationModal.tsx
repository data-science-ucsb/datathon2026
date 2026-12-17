import React from 'react';
import type { Registration } from './OrganizerDashboardTypes';

interface OrganizerRegistrationModalProps {
  registration: Registration | null;
  onClose: () => void;
}

const getStatusBadgeClass = (status: string) => {
  if (status === 'accepted') return 'bg-green-500/20 text-green-400';
  if (status === 'waitlisted') return 'bg-[#fcd20f]/15 text-[#fcd20f]';
  if (status === 'rejected') return 'bg-red-500/20 text-red-400';
  return 'bg-[#273f87]/40 text-[#8fa8f0]';
};

const getRoleBadgeClass = (role: string) => {
  return role === 'organizer' ? 'bg-[#fcd20f]/15 text-[#fcd20f]' : 'bg-white/10 text-[#9aa0b4]';
};

const OrganizerRegistrationModal: React.FC<OrganizerRegistrationModalProps> = ({ registration, onClose }) => {
  if (!registration) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-6"
      onClick={onClose}
    >
      <div
        className="bg-[#1c2340] border border-white/10 rounded-3xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-start mb-6">
          <h2 className="text-2xl font-bold">Registration Details</h2>
          <button
            onClick={onClose}
            className="text-[#9aa0b4] hover:text-white transition"
          >
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-[#7d849b]">Name</p>
              <p className="text-lg font-medium">{registration.name || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-[#7d849b]">Email</p>
              <p className="text-lg font-medium">{registration.email}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-[#7d849b]">School</p>
              <p className="text-lg font-medium">{registration.school || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-[#7d849b]">Year</p>
              <p className="text-lg font-medium">{registration.year || '—'}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-[#7d849b]">Major</p>
              <p className="text-lg font-medium">{registration.major || '—'}</p>
            </div>
            <div>
              <p className="text-sm text-[#7d849b]">Phone</p>
              <p className="text-lg font-medium">{registration.phone || 'Not provided'}</p>
            </div>
          </div>

          <div>
            <p className="text-sm text-[#7d849b]">Text Updates</p>
            <p className="text-lg font-medium">{registration.smsOptIn ? 'Yes' : 'No'}</p>
          </div>

          {registration.applicationCompleted && (
            <>
              <div>
                <p className="text-sm text-[#7d849b]">Dietary Restrictions</p>
                <p className="text-lg font-medium">{registration.dietaryRestrictions || 'None'}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-[#7d849b]">Team Status</p>
                  <p className="text-lg font-medium">
                    {registration.hasTeam === 'yes' ? 'Has a team' : 'Looking for a team'}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-[#7d849b]">Hackathon Experience</p>
                  <p className="text-lg font-medium">{registration.hackathonExperience}/5</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-[#7d849b]">Coding Experience</p>
                  <p className="text-lg font-medium">{registration.codingExperience}/5</p>
                </div>
                <div>
                  <p className="text-sm text-[#7d849b]">Heard From</p>
                  <p className="text-lg font-medium">{registration.heardFrom}</p>
                </div>
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-[#7d849b]">Status</p>
              <span className={`inline-block mt-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusBadgeClass(registration.status)}`}>
                {registration.status}
              </span>
            </div>
            <div>
              <p className="text-sm text-[#7d849b]">Role</p>
              <span className={`inline-block mt-1 px-3 py-1 rounded-full text-sm font-medium ${getRoleBadgeClass(registration.role)}`}>
                {registration.role}
              </span>
            </div>
          </div>

          <div>
            <p className="text-sm text-[#7d849b]">Registration Date</p>
            <p className="text-lg font-medium">{new Date(registration.createdAt).toLocaleString()}</p>
          </div>

          <div>
            <p className="text-sm text-[#7d849b]">User ID</p>
            <p className="text-sm font-mono text-[#9aa0b4]">{registration.uid}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizerRegistrationModal;
