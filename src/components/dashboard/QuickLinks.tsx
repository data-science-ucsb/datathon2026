import React from 'react';

interface QuickLinksProps {
  onOpenSchedule: () => void;
}

const card =
  'group flex items-center gap-4 rounded-3xl bg-[#1c2340] border border-white/10 p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-[#fcd20f]/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fcd20f]';
const arrow = (
  <svg className="ml-auto h-5 w-5 text-[#9aa0b4] transition group-hover:translate-x-0.5 group-hover:text-[#fcd20f]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
  </svg>
);

const QuickLinks: React.FC<QuickLinksProps> = ({ onOpenSchedule }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <a href="https://discord.gg/j8Zr8xsb" target="_blank" rel="noopener noreferrer" className={card}>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#5865F2]">
          <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
          </svg>
        </span>
        <span>
          <span className="block font-display text-lg font-semibold">Join the Discord</span>
          <span className="block text-sm text-[#9aa0b4]">Get help and find teammates</span>
        </span>
        {arrow}
      </a>

      <a href="mailto:datascience.ucsb@gmail.com" className={card}>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#273f87]">
          <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        </span>
        <span className="min-w-0">
          <span className="block font-display text-lg font-semibold">Email the organizers</span>
          <span className="block truncate text-sm text-[#9aa0b4]">datascience.ucsb@gmail.com</span>
        </span>
        {arrow}
      </a>

      <button type="button" onClick={onOpenSchedule} className={card}>
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#fcd20f]">
          <svg className="h-6 w-6 text-[#151a2d]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </span>
        <span>
          <span className="block font-display text-lg font-semibold">Event schedule</span>
          <span className="block text-sm text-[#9aa0b4]">See the full weekend</span>
        </span>
        {arrow}
      </button>
    </div>
  );
};

export default QuickLinks;
