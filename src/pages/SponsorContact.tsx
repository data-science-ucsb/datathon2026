import React, { useState } from 'react';
import { Button } from '../components/ui/button';
import { EVENT_YEAR, SPONSOR_EMAIL, SPONSOR_MAILTO } from '../data';

// Sponsors contact the team by email; there's no inquiry form anymore.
const SponsorContact: React.FC = () => {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SPONSOR_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard can be blocked; the address is on screen to copy by hand.
    }
  };

  return (
    <main className="min-h-screen bg-[#151a2d] font-text text-[#f6f4ee] pt-32 pb-20 px-5 sm:px-8">
      <div className="mx-auto max-w-[1248px] grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_420px] gap-12 items-start">
        <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#fcd20f] mb-4">Sponsor the datathon</p>
        <h1 className="font-display text-[40px] sm:text-[64px] leading-[1.02] tracking-[-0.035em]">
          Partner with UCSB Datathon {EVENT_YEAR}
        </h1>
        <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-[#c9cde0]">
          Sponsors fund the prizes and the food, bring mentors and datasets, and see every project at the demos.
          Email the Data Science UCSB team and we'll send you the sponsorship packet.
        </p>

        <div className="mt-10 rounded-3xl bg-[#f6f4ee] text-[#151a2d] p-6 sm:p-8">
          <div className="min-w-0">
            <p className="text-sm text-[#5b6070]">Email us at</p>
            <p className="mt-1 font-display text-2xl sm:text-3xl font-semibold tracking-tight break-words">{SPONSOR_EMAIL}</p>
          </div>
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <Button asChild size="lg" className="bg-[#273f87] text-[#f6f4ee] shadow-none hover:bg-[#2f4ea3] focus-visible:ring-offset-[#f6f4ee]">
              <a href={SPONSOR_MAILTO}>Write an email</a>
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={copyEmail}
              className="border-[#151a2d]/20 text-[#151a2d] hover:border-[#151a2d]/45 hover:bg-[#151a2d]/[0.05] focus-visible:ring-offset-[#f6f4ee]"
            >
              {copied ? 'Copied' : 'Copy address'}
            </Button>
          </div>
        </div>
        </div>
        <div className="overflow-hidden rounded-3xl lg:mt-10">
          <img
            src="/img/team-960.webp"
            srcSet="/img/team-960.webp 960w, /img/team-2000.webp 2000w"
            sizes="(min-width: 1024px) 420px, 100vw"
            alt="Students working together at a past UCSB Datathon"
            className="h-full w-full aspect-[4/5] object-cover transition duration-500 hover:scale-[1.03]"
          />
        </div>
      </div>
    </main>
  );
};

export default SponsorContact;
