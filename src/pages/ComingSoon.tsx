import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import dsLogo from '../assets/ds-logo.png';
import { EVENT_YEAR, ARCHIVE_2026_URL } from '../data';

// Holding page for datathon.ucsdatascience.com while the 2027 event is being planned.
// The theme name is left off on purpose: the 2027 theme hasn't been picked yet.
const ComingSoon: React.FC = () => {
  const reduceMotion = useReducedMotion();

  // The hero enters once on load; nothing else moves with the scroll.
  const enter = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <main className="relative min-h-screen overflow-hidden bg-gray-950">
      {/* Same quiet glow as the current theme */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-[28rem] w-[28rem] rounded-full bg-blue-600/15 blur-[140px]" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[24rem] w-[24rem] rounded-full bg-purple-600/10 blur-[140px]" />

      <section
        aria-labelledby="coming-soon-title"
        className="relative mx-auto grid min-h-screen max-w-7xl grid-cols-1 items-center gap-12 px-6 pb-16 pt-32 lg:grid-cols-12 lg:gap-16 lg:pt-24"
      >
        {/* Copy */}
        <div className="lg:col-span-6">
          <motion.div {...enter(0)} className="mb-10">
          <a
            href="https://datascienceucsb.org"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/[0.03] py-2 pl-2 pr-5 transition-colors hover:border-white/25"
          >
            <img src={dsLogo} alt="" className="h-8 w-8 object-contain" />
            <span className="text-sm text-gray-300 transition-colors group-hover:text-white">
              Hosted by Data Science UCSB
            </span>
          </a>
          </motion.div>

          <motion.p
            {...enter(0.05)}
            className="mono mb-5 flex items-center gap-2 text-sm uppercase tracking-[0.25em] text-blue-400"
          >
            <span className="relative flex h-2 w-2" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-blue-500" />
            </span>
            Coming soon
          </motion.p>

          <motion.h1
            {...enter(0.1)}
            id="coming-soon-title"
            className="mb-6 text-5xl font-extrabold leading-[1.02] tracking-tight text-white md:text-7xl"
          >
            UCSB Datathon <span className="gradient-text">{EVENT_YEAR}</span>
          </motion.h1>

          <motion.p {...enter(0.15)} className="mb-4 max-w-xl text-lg leading-relaxed text-gray-300 md:text-xl">
            A 36-hour data hackathon at UC Santa Barbara, where student teams build projects on real
            datasets over one weekend.
          </motion.p>
          <motion.p {...enter(0.2)} className="mb-10 max-w-xl text-base leading-relaxed text-gray-500">
            We're setting the dates, theme and tracks now. Registration opens here once they're
            final.
          </motion.p>

          <motion.div {...enter(0.25)} className="flex flex-col gap-4 sm:flex-row">
            <Link
              to="/sponsor"
              className="inline-flex min-h-[48px] items-center justify-center rounded-xl bg-blue-600 px-7 py-3 text-base font-bold text-white shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5 hover:bg-blue-500 active:translate-y-0 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              Sponsor the {EVENT_YEAR} event
            </Link>
            <a
              href={ARCHIVE_2026_URL}
              className="group inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-white/15 px-7 py-3 text-base font-semibold text-gray-200 transition-all hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/5 active:translate-y-0 active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-400"
            >
              See the 2026 event
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
                &rarr;
              </span>
            </a>
          </motion.div>
        </div>

        {/* A real photo from a past datathon */}
        <motion.div
          {...(reduceMotion
            ? {}
            : {
                initial: { opacity: 0, scale: 0.98 },
                animate: { opacity: 1, scale: 1 },
                transition: { duration: 0.8, delay: 0.15, ease: [0.22, 1, 0.36, 1] as const },
              })}
          className="lg:col-span-6"
        >
          <div className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 shadow-2xl shadow-black/50">
            <img
              src="/coming-soon-hall.webp"
              srcSet="/coming-soon-hall-800.webp 800w, /coming-soon-hall.webp 1800w"
              sizes="(min-width: 1024px) 50vw, 100vw"
              width={1800}
              height={1200}
              alt="Students working on laptops in a full hall at a past UCSB datathon"
              className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-gray-950/50 via-transparent to-transparent" />
          </div>
        </motion.div>
      </section>
    </main>
  );
};

export default ComingSoon;
