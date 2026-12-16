import React from 'react';
import { EVENT_YEARS } from '../../firebase/eventYear';

interface OrganizerDashboardHeaderProps {
  onLogout: () => void;
  selectedYear: number;
  onYearChange: (year: number) => void;
}

const OrganizerDashboardHeader: React.FC<OrganizerDashboardHeaderProps> = ({ onLogout, selectedYear, onYearChange }) => {
  return (
    <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Organizer Dashboard</h1>
        <p className="text-gray-400">Registrations, check-in and teams for the {selectedYear} datathon</p>
      </div>
      <div className="flex items-center gap-3">
        <div role="group" aria-label="Event year" className="flex rounded-full border border-white/10 bg-white/[0.03] p-1">
          {EVENT_YEARS.map((year) => (
            <button
              key={year}
              type="button"
              onClick={() => onYearChange(year)}
              aria-pressed={selectedYear === year}
              className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                selectedYear === year ? 'bg-[#fcd20f] text-[#151a2d]' : 'text-gray-400 hover:text-white'
              }`}
            >
              {year}
            </button>
          ))}
        </div>
        <button
          onClick={onLogout}
          className="px-4 py-2 rounded-lg bg-red-600/10 hover:bg-red-600/20 backdrop-blur-xl border border-red-500/20 hover:border-red-400/40 text-red-300/80 hover:text-red-200 text-sm font-medium transition-all duration-300"
        >
          Logout
        </button>
      </div>
    </div>
  );
};

export default OrganizerDashboardHeader;
