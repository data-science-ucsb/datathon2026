import React from 'react';

// Ring mark for the 2027 site (brass ring, stone dot).
const Mark: React.FC = () => (
  <span aria-hidden="true" className="relative inline-block h-6 w-6 rounded-full border-[3px] border-[#bfb21a]">
    <span className="absolute left-1/2 top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e8e8e3]" />
  </span>
);

export default Mark;
