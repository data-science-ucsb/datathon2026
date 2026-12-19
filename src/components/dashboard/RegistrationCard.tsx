import React from 'react';
import { Button } from '../ui/button';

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
}

interface RegistrationCardProps {
  registration: Registration;
  onViewDetails: () => void;
  // Extra buttons shown beside "View full details" (e.g. Unsubmit).
  actions?: React.ReactNode;
  // Shown between the header and the details (e.g. an unsubmit confirmation).
  notice?: React.ReactNode;
}

const RegistrationCard: React.FC<RegistrationCardProps> = ({ registration, onViewDetails, actions, notice }) => {
  const fields = [
    ['Name', registration.name],
    ['Email', registration.email],
    ['School', registration.school],
    ['Major', registration.major],
  ];
  return (
    <section className="rounded-3xl bg-[#1c2340] border border-white/10 overflow-hidden">
      <div className="p-6 sm:p-8 flex flex-wrap justify-between items-center gap-4 border-b border-white/10">
        <h2 className="font-display text-2xl font-semibold tracking-tight">My registration</h2>
        <div className="flex flex-wrap gap-2">
          {actions}
          <Button variant="outline" size="sm" onClick={onViewDetails}>View full details</Button>
        </div>
      </div>
      {notice}
      <dl className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
        {fields.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-[#9aa0b4]">{label}</dt>
            <dd className="mt-1 text-lg font-medium break-words">{value || '—'}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
};

export default RegistrationCard;