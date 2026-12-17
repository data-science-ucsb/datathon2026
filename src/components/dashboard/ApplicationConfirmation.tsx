import React, { useEffect, useRef } from 'react';
import { EVENT_YEAR, REGISTRATION_CLOSES, REGISTRATION_OPENS } from '../../data';

interface ApplicationConfirmationProps {
  firstName?: string;
  onClose: () => void;
}

// Shown once, right after a student submits their application.
const timeline = [
  { date: REGISTRATION_OPENS, title: 'Registration opens', body: 'Applications are open on this site.', done: true },
  { date: 'Today', title: 'Application submitted', body: 'We have your application. You can view it from your dashboard.', done: true },
  { date: REGISTRATION_CLOSES, title: 'Registration closes', body: 'Last day to apply. Tell friends who still want to join.', done: false },
  { date: 'After close', title: 'Decisions go out', body: "We'll email you whether you're accepted or waitlisted.", done: false },
  { date: 'TBA', title: 'Event weekend', body: 'Check in at the front desk with the email you registered with.', done: false },
];

const ApplicationConfirmation: React.FC<ApplicationConfirmationProps> = ({ firstName, onClose }) => {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0e1a]/75 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmation-title"
        onClick={(e) => e.stopPropagation()}
        className="font-text w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-[28px] bg-[#f6f4ee] text-[#151a2d] p-6 sm:p-8 shadow-2xl"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#fcd20f]">
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h2 id="confirmation-title" className="mt-5 font-display text-3xl font-semibold tracking-tight">
          {firstName ? `You're in the running, ${firstName}` : "You're in the running"}
        </h2>
        <p className="mt-2 text-[#5b6070]">
          Your application for UCSB Datathon {EVENT_YEAR} is submitted. Here's what happens next.
        </p>

        <ol className="mt-7">
          {timeline.map((item, index) => (
            <li key={item.title} className="relative flex gap-4 pb-6 last:pb-0">
              {index < timeline.length - 1 && (
                <span aria-hidden="true" className="absolute left-[11px] top-7 bottom-0 w-px bg-[#151a2d]/15" />
              )}
              <span
                className={`relative mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                  item.done ? 'bg-[#273f87] text-white' : 'border-2 border-[#151a2d]/20 bg-[#f6f4ee]'
                }`}
              >
                {item.done && (
                  <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#273f87]">{item.date}</p>
                <p className="mt-0.5 font-medium">
                  {item.title}
                  <span className="sr-only">{item.done ? ' (done)' : ''}</span>
                </p>
                <p className="mt-0.5 text-sm text-[#5b6070]">{item.body}</p>
              </div>
            </li>
          ))}
        </ol>

        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="mt-8 h-12 w-full rounded-full bg-[#151a2d] text-[#f6f4ee] font-medium hover:bg-[#273f87] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#fcd20f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6f4ee] transition-colors"
        >
          Go to my dashboard
        </button>
      </div>
    </div>
  );
};

export default ApplicationConfirmation;
