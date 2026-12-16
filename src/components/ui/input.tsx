import * as React from 'react';
import { cn } from '../../lib/utils';

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      type={type}
      ref={ref}
      className={cn(
        'flex h-11 w-full rounded-xl border border-[#e8e8e3]/[0.12] bg-[#e8e8e3]/[0.04] px-4 text-[15px] text-[#e8e8e3] placeholder:text-[#91908d]/70 transition-colors hover:border-[#e8e8e3]/25 focus-visible:border-[#bfb21a]/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bfb21a]/25 disabled:cursor-not-allowed disabled:opacity-50',
        className
      )}
      {...props}
    />
  )
);
Input.displayName = 'Input';

export { Input };
