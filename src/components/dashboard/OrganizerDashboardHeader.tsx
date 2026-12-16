import React from 'react';
import { EVENT_YEARS } from '../../firebase/eventYear';
import { Button } from '../ui/button';

interface OrganizerDashboardHeaderProps {
  onLogout: () => void;
  selectedYear: number;
  onYearChange: (year: number) => void;
}

const OrganizerDashboardHeader: React.FC<OrganizerDashboardHeaderProps> = ({ onLogout, selectedYear, onYearChange }) => {
  return (
    <div className="flex flex-wrap justify-between items-end gap-6 mb-10">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#fcd20f] mb-3">Organizer · UCSB Datathon {selectedYear}</p>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight">Event dashboard</h1>
        <p className="mt-3 text-[#9aa0b4]">Registrations, check-in and teams for the {selectedYear} datathon.</p>
      </div>
      <div className="flex items-center gap-3">
        <div role="group" aria-label="Event year" className="flex rounded-full border border-white/10 bg-white/[0.04] p-1">
          {EVENT_YEARS.map((year) => (
            <button
              key={year}
              type="button"
              onClick={() => onYearChange(year)}
              aria-pressed={selectedYear === year}
              className={`h-9 px-4 rounded-full text-sm font-semibold transition-colors ${
                selectedYear === year ? 'bg-[#fcd20f] text-[#151a2d]' : 'text-[#9aa0b4] hover:text-white'
              }`}
            >
              {year}
            </button>
          ))}
        </div>
        <Button variant="outline" onClick={onLogout}>Log out</Button>
      </div>
    </div>
  );
};

export default OrganizerDashboardHeader;
