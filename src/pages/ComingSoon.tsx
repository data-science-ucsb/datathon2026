import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import dsLogo from '../assets/ds-logo.png';
import { Button } from '../components/ui/button';
import { EVENT_YEAR, REGISTRATION_CLOSES, REGISTRATION_OPENS, SPONSOR_EMAIL, SPONSOR_MAILTO } from '../data';

/*
  2027 coming-soon page (taste-skill deal)
  kind: event page, site-kind other: real photographs from past datathons, flat colour, type
  palette: Data Science UCSB club colors (navy #151a2d, blue #273f87, cream #f6f4ee, gold #fcd20f),
    taken from datascienceucsb.org so the datathon reads as part of the club.
  type: Red Hat Display / Red Hat Text, display weight 400
  hero: film frame (one rounded photo frame filling the first screen, words in a solid stone box at its foot)
  moment: pinned chapters (three steps of the weekend; the photo changes with each step)
  close: close-photo · footer: footer-columns · buttons: pill · mark: the DS UCSB logo
  Facts come from the 2026 FAQ (36 hours, free, teams of 2 to 5, workshops, food).
*/

const photo = (name: string) => ({
  src: `/img/${name}-2000.webp`,
  srcSet: `/img/${name}-960.webp 960w, /img/${name}-2000.webp 2000w`,
});

const CHAPTERS = [
  {
    title: 'Form a team',
    body: 'Bring a team of two to five, or find one at the team-finding social. Any student at any level can join!',
    image: 'team',
    alt: 'Students sharing snacks and drinks around a table at the datathon',
  },
  {
    title: 'Build for 36 hours',
    body: 'Pick a track and get to building on your favorite ideas with your friends. We have live workshops running through the weekend and great food coming!',
    image: 'build',
    alt: 'A full hall of students working on laptops',
  },
  {
    title: 'Present what you found',
    body: 'Every team demos its project to the judges at the end of the weekend, and the winners go home with prizes.',
    image: 'present',
    alt: 'A team presenting their project at the podium',
  },
] as const;

const ComingSoon: React.FC = () => {
  const reduceMotion = useReducedMotion();
  const [active, setActive] = useState(0);
  const chaptersRef = useRef<HTMLElement>(null);

  // Pinned chapters: the section is two screens tall, its inner frame sticks, and the step follows scroll progress.
  useEffect(() => {
    const onScroll = () => {
      const el = chaptersRef.current;
      if (!el || window.innerWidth < 1024) return;
      const rect = el.getBoundingClientRect();
      const travel = el.offsetHeight - window.innerHeight;
      const progress = Math.min(Math.max(-rect.top / Math.max(travel, 1), 0), 0.999);
      setActive(Math.floor(progress * CHAPTERS.length));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const enter = (delay: number) =>
    reduceMotion
      ? {}
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  const FAQS = [
  {
    q: 'What is the UCSB Datathon?',
    a: 'A 36-hour hackathon at UC Santa Barbara, hosted by Data Science UCSB. Teams spend the weekend building projects on real, open-ended datasets, then present them to judges.',
  },
  {
    q: 'When is registration?',
    a: `Registration opens ${REGISTRATION_OPENS} and closes ${REGISTRATION_CLOSES}, ${EVENT_YEAR}. You'll register on this site.`,
  },
  { q: 'When is the datathon?', a: "We're setting the 2027 event dates now. They'll go up on this page soon." },
  { q: 'Who can participate?', a: 'Any student with a passion for data and software. It is open to all university students in the United States.' },
  { q: 'How big are teams?', a: 'Two to five people. Form your own team, or find one at our team-finding socials.' },
  { q: 'Does it cost anything?', a: 'No. The datathon is free for every registered participant, and we provide food, swag and sponsor resources.' },
  { q: 'Do I need experience?', a: 'No. Every experience level is welcome, and we run live workshops during the datathon.' },
];

  const navLink =
    'rounded-full px-4 py-2.5 text-[15px] text-[#f6f4ee]/75 transition-colors hover:bg-[#f6f4ee]/[0.06] hover:text-[#f6f4ee]';
  const footLink = 'inline-block py-2 transition-colors hover:text-[#f6f4ee]';

  return (
    <div className="font-text bg-[#151a2d] text-[#f6f4ee] antialiased">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-[#fcd20f] focus:px-4 focus:py-2 focus:text-[#151a2d]"
      >
        Skip to content
      </a>

      <header className="mx-auto flex h-[72px] max-w-[1312px] items-center justify-between px-4 sm:px-8 md:grid md:grid-cols-[1fr_auto_1fr]">
        <Link to="/" className="flex items-center gap-2.5 justify-self-start py-2" aria-label="UCSB Datathon home">
          <img src={dsLogo} alt="" className="h-8 w-8 rounded-lg bg-white object-contain p-0.5" />
          <span className="font-display whitespace-nowrap text-lg tracking-tight">UCSB Datathon</span>
        </Link>
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          <a href="#weekend" className={navLink}>The weekend</a>
          <a href="#faq" className={navLink}>FAQ</a>
          <Link to="/sponsor" className={navLink}>Sponsors</Link>
        </nav>
        <div className="justify-self-end">
          <Button asChild variant="outline" size="sm" className="h-11 px-5">
            <Link to="/login">Log in</Link>
          </Button>
        </div>
      </header>

      <main id="main">
        {/* Hero: film frame */}
        <section aria-labelledby="hero-title" className="px-4 pb-4 sm:px-8">
          <motion.div
            {...(reduceMotion
              ? {}
              : {
                  initial: { opacity: 0, scale: 0.985 },
                  animate: { opacity: 1, scale: 1 },
                  transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] as const },
                })}
            className="relative mx-auto h-[calc(100svh-88px)] min-h-[600px] max-w-[1280px] overflow-hidden rounded-[28px] bg-[#1c2340]"
          >
            <img
              {...photo('hall')}
              sizes="(min-width: 1312px) 1280px, 100vw"
              alt="A packed hall of students at the UCSB datathon, with a speaker at the front"
              fetchPriority="high"
              className="absolute inset-x-0 top-0 h-[58%] w-full object-cover object-[60%_80%] sm:inset-0 sm:h-full sm:object-center"
            />
            <div className="absolute inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-8 sm:left-8 sm:max-w-[600px]">
              <div className="rounded-[20px] bg-[#f6f4ee] p-6 text-[#151a2d] sm:p-10">
                <motion.p {...enter(0.15)} className="mb-4 flex items-center gap-2 text-sm font-medium">
                  <span className="h-2 w-2 rounded-full bg-[#fcd20f] ring-4 ring-[#fcd20f]/25" aria-hidden="true" />
                  Coming soon · Hosted by Data Science UCSB
                </motion.p>
                <motion.h1
                  {...enter(0.22)}
                  id="hero-title"
                  className="font-display mb-4 text-[40px] font-normal leading-[1.02] tracking-[-0.035em] sm:text-[72px]"
                >
                  UCSB Datathon {EVENT_YEAR}
                </motion.h1>
                <motion.p {...enter(0.3)} className="mb-5 max-w-[42ch] text-[17px] leading-relaxed text-[#5b6070]">
                  A free 36-hour data hackathon at UC Santa Barbara. We're setting the event dates and the theme now.
                </motion.p>
                <motion.dl {...enter(0.34)} className="mb-7 grid grid-cols-2 gap-3 sm:max-w-[360px]">
                  <div className="rounded-2xl border border-[#151a2d]/10 px-4 py-3">
                    <dt className="text-sm text-[#5b6070]">Registration opens</dt>
                    <dd className="font-display text-2xl tracking-[-0.02em]">{REGISTRATION_OPENS}</dd>
                  </div>
                  <div className="rounded-2xl border border-[#151a2d]/10 px-4 py-3">
                    <dt className="text-sm text-[#5b6070]">Registration closes</dt>
                    <dd className="font-display text-2xl tracking-[-0.02em]">{REGISTRATION_CLOSES}</dd>
                  </div>
                </motion.dl>
                <motion.div {...enter(0.38)} className="flex flex-col gap-3 sm:flex-row">
                  <Button
                    asChild
                    size="lg"
                    className="bg-[#273f87] text-[#f6f4ee] shadow-none hover:bg-[#2f4ea3] focus-visible:ring-offset-[#f6f4ee]"
                  >
                    <a href={SPONSOR_MAILTO}>Sponsor the datathon</a>
                  </Button>
                  <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="border-[#151a2d]/20 text-[#151a2d] hover:border-[#151a2d]/45 hover:bg-[#151a2d]/[0.05] focus-visible:ring-offset-[#f6f4ee]"
                  >
                    <a href="#weekend">See the weekend</a>
                  </Button>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </section>

        {/* Pinned chapters: the weekend in three steps */}
        <section id="weekend" ref={chaptersRef} aria-labelledby="weekend-title" className="relative lg:h-[200vh]">
          <div className="mx-auto max-w-[1312px] px-4 py-24 sm:px-8 lg:sticky lg:top-0 lg:flex lg:h-screen lg:items-center lg:py-0">
            <div className="grid w-full grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5 lg:self-center">
                <h2 id="weekend-title" className="font-display mb-10 text-[40px] leading-[1.05] tracking-[-0.03em] sm:text-[56px]">
                  How the weekend runs
                </h2>
                <ol className="space-y-2">
                  {CHAPTERS.map((chapter, i) => {
                    const isActive = active === i;
                    return (
                      <li
                        key={chapter.title}
                        className={`rounded-2xl border p-6 transition-[background-color,border-color,opacity] duration-500 ${
                          isActive ? 'border-[#f6f4ee]/15 bg-[#1c2340]' : 'border-transparent lg:opacity-55'
                        }`}
                      >
                        <h3 className="font-display mb-2 flex items-baseline gap-3 text-2xl tracking-[-0.02em]">
                          <span className="text-base text-[#fcd20f]">0{i + 1}</span>
                          {chapter.title}
                        </h3>
                        <p className="text-[16px] leading-relaxed text-[#9aa0b4]">{chapter.body}</p>
                        {/* On narrow screens each step carries its own photo */}
                        <div className="mt-5 overflow-hidden rounded-2xl lg:hidden">
                          <img {...photo(chapter.image)} sizes="100vw" alt={chapter.alt} loading="lazy" className="aspect-[3/2] w-full object-cover" />
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
              <div className="relative hidden lg:col-span-7 lg:block">
                <div className="group relative aspect-[4/3] overflow-hidden rounded-[24px]">
                  {CHAPTERS.map((chapter, i) => (
                    <img
                      key={chapter.image}
                      {...photo(chapter.image)}
                      sizes="(min-width: 1024px) 60vw, 100vw"
                      alt={active === i ? chapter.alt : ''}
                      aria-hidden={active !== i}
                      className={`absolute inset-0 h-full w-full object-cover transition-[opacity,transform] ${
                        reduceMotion ? 'duration-0' : 'duration-700'
                      } group-hover:scale-[1.02] ${active === i ? 'opacity-100' : 'opacity-0'}`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-title" className="mx-auto max-w-[1312px] px-4 py-24 sm:px-8 lg:py-32">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
            <h2 id="faq-title" className="font-display text-[40px] leading-[1.05] tracking-[-0.03em] sm:text-[56px] lg:col-span-4">
              FAQ
            </h2>
            <div className="divide-y divide-[#f6f4ee]/10 border-y border-[#f6f4ee]/10 lg:col-span-8">
              {FAQS.map((item) => (
                <details key={item.q} className="group">
                  <summary className="flex min-h-[64px] cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-xl transition-colors hover:text-[#fcd20f] [&::-webkit-details-marker]:hidden">
                    {item.q}
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#f6f4ee]/20 text-lg transition-transform duration-300 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="max-w-[60ch] pb-6 text-[17px] leading-relaxed text-[#9aa0b4]">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* Close: photo */}
        <section aria-labelledby="close-title" className="px-4 pb-4 sm:px-8">
          <div className="relative mx-auto flex min-h-[calc(100svh-32px)] max-w-[1280px] items-end overflow-hidden rounded-[28px]">
            <img
              {...photo('group')}
              sizes="(min-width: 1312px) 1280px, 100vw"
              alt="Organizers, judges and students together after the awards"
              loading="lazy"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#151a2d] via-[#151a2d]/40 to-transparent" />
            <div className="relative w-full p-6 sm:p-12">
              <h2 id="close-title" className="font-display mb-6 max-w-[16ch] text-[40px] leading-[1.02] tracking-[-0.035em] sm:text-[72px]">
                Meet the students who build with your data
              </h2>
              <p className="mb-8 max-w-[46ch] text-[17px] leading-relaxed text-[#f6f4ee]/85">
                Sponsors fund the prizes and the food, bring mentors and datasets, and see every project at the demos.
              </p>
              <Button asChild size="lg">
                <a href={SPONSOR_MAILTO}>Email us about sponsoring</a>
              </Button>
              <p className="mt-4 text-sm text-[#f6f4ee]/75">
                Or write to{' '}
                <a href={SPONSOR_MAILTO} className="underline decoration-[#fcd20f]/60 underline-offset-4 hover:text-[#f6f4ee]">
                  {SPONSOR_EMAIL}
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-[1312px] px-4 pb-10 pt-16 sm:px-8">
        <div className="grid grid-cols-1 gap-10 border-t border-[#f6f4ee]/10 pt-10 sm:grid-cols-3">
          <div>
            <div className="mb-3">
              <span className="font-display text-lg">UCSB Datathon {EVENT_YEAR}</span>
            </div>
            <p className="max-w-[32ch] text-sm leading-relaxed text-[#9aa0b4]">A free 36-hour data hackathon at UC Santa Barbara.</p>
          </div>
          <nav aria-label="Datathon">
            <h2 className="mb-2 text-sm font-medium text-[#f6f4ee]">Datathon</h2>
            <ul className="text-sm text-[#9aa0b4]">
              <li><a href="#weekend" className={footLink}>The weekend</a></li>
              <li><a href="#faq" className={footLink}>FAQ</a></li>
              <li><Link to="/sponsor" className={footLink}>Sponsor us</Link></li>
              <li><Link to="/login" className={footLink}>Log in</Link></li>
            </ul>
          </nav>
          <nav aria-label="Data Science UCSB">
            <h2 className="mb-2 text-sm font-medium text-[#f6f4ee]">Data Science UCSB</h2>
            <ul className="text-sm text-[#9aa0b4]">
              <li>
                <a href="https://datascienceucsb.org" target="_blank" rel="noopener noreferrer" className={footLink}>
                  datascienceucsb.org
                </a>
              </li>
            </ul>
          </nav>
        </div>
      </footer>
    </div>
  );
};

export default ComingSoon;
