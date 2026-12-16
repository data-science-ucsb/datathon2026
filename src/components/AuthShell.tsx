import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { EVENT_YEAR } from '../data';

// Shared frame for sign-in, sign-up and password reset: a real photo from a past datathon on the left,
// the form on a navy panel on the right. Same palette and type as the 2027 coming-soon page.
interface AuthShellProps {
  title: string;
  subtitle: React.ReactNode;
  photo: 'team' | 'build' | 'present' | 'group' | 'hall';
  photoAlt: string;
  children: React.ReactNode;
}

const AuthShell: React.FC<AuthShellProps> = ({ title, subtitle, photo, photoAlt, children }) => {
  const reduceMotion = useReducedMotion();
  return (
    <div className="font-text min-h-screen bg-[#151a2d] px-4 pb-10 pt-24 text-[#f6f4ee] antialiased sm:px-8 sm:pt-28">
      <motion.div
        {...(reduceMotion
          ? {}
          : { initial: { opacity: 0, y: 12 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } })}
        className="mx-auto grid max-w-[1120px] grid-cols-1 gap-4 md:min-h-[640px] md:grid-cols-2"
      >
        <div className="relative hidden overflow-hidden rounded-[28px] md:block">
          <img
            src={`/img/${photo}-960.webp`}
            srcSet={`/img/${photo}-960.webp 960w, /img/${photo}-2000.webp 2000w`}
            sizes="560px"
            alt={photoAlt}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#151a2d]/90 via-[#151a2d]/10 to-transparent" />
          <div className="absolute bottom-0 left-0 p-10">
            <p className="mb-2 flex items-center gap-2 text-sm text-[#f6f4ee]/80">
              <span className="h-2 w-2 rounded-full bg-[#fcd20f]" aria-hidden="true" />
              Hosted by Data Science UCSB
            </p>
            <p className="font-display text-[44px] leading-[1.02] tracking-[-0.035em]">UCSB Datathon {EVENT_YEAR}</p>
          </div>
        </div>

        <div className="flex flex-col justify-center rounded-[28px] border border-[#f6f4ee]/[0.08] bg-[#1a2038] p-6 sm:p-12">
          <div className="mb-8">
            <h1 className="font-display mb-2 text-[34px] leading-[1.05] tracking-[-0.03em]">{title}</h1>
            <p className="text-[15px] text-[#9aa0b4]">{subtitle}</p>
          </div>
          {children}
        </div>
      </motion.div>
    </div>
  );
};

export const FormError: React.FC<{ message: string }> = ({ message }) =>
  message ? (
    <p role="alert" className="rounded-xl border border-red-400/25 bg-red-500/10 px-4 py-3 text-sm text-red-300">
      {message}
    </p>
  ) : null;

export const AuthDivider: React.FC<{ label: string }> = ({ label }) => (
  <div className="my-6 flex items-center gap-4 text-xs text-[#9aa0b4]">
    <span className="h-px flex-1 bg-[#f6f4ee]/10" />
    {label}
    <span className="h-px flex-1 bg-[#f6f4ee]/10" />
  </div>
);

export default AuthShell;
