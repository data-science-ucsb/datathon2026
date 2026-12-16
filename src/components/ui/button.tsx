import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

// shadcn/ui-style button, themed to the 2027 palette (DS UCSB navy, blue, cream, gold).
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-[transform,background-color,border-color,color,box-shadow] duration-200 ease-out hover:-translate-y-px active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fcd20f] focus-visible:ring-offset-2 focus-visible:ring-offset-[#151a2d] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-[#fcd20f] text-[#151a2d] hover:bg-[#ffdd3d] shadow-[0_1px_0_rgba(255,255,255,0.25)_inset,0_8px_24px_-12px_rgba(252,210,15,0.45)]',
        light: 'bg-[#f6f4ee] text-[#151a2d] hover:bg-white',
        outline: 'border border-[#f6f4ee]/20 bg-transparent text-[#f6f4ee] hover:border-[#f6f4ee]/45 hover:bg-[#f6f4ee]/[0.06]',
        ghost: 'text-[#f6f4ee] hover:bg-[#f6f4ee]/[0.08]',
        link: 'rounded-none px-0 text-[#f6f4ee] underline-offset-4 hover:translate-y-0 hover:underline',
      },
      size: {
        default: 'h-11 px-6 text-[15px]',
        sm: 'h-9 px-4 text-sm',
        lg: 'h-12 px-7 text-base',
        icon: 'h-11 w-11',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
