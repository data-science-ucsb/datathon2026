import React from 'react';

interface RegistrationStatusProps {
  status: string;
}

const RegistrationStatus: React.FC<RegistrationStatusProps> = ({ status }) => {
  const getStatusStyles = () => {
    switch (status) {
      case 'accepted':
        return 'bg-green-500/20 text-green-400';
      case 'waitlisted':
        return 'bg-[#fcd20f]/15 text-[#fcd20f]';
      case 'rejected':
        return 'bg-red-500/20 text-red-400';
      default:
        return 'bg-[#273f87]/40 text-[#8fa8f0]';
    }
  };

  return (
    <div className="bg-[#1c2340] border border-white/10 rounded-3xl p-6 mb-6">
      <h2 className="font-display text-xl font-semibold tracking-tight mb-4">Registration Status</h2>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[#9aa0b4] mb-2">Your application status:</p>
          <span className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${getStatusStyles()}`}>
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </span>
        </div>
      </div>
    </div>
  );
};

export default RegistrationStatus;