import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

// shadcn/ui-style button, themed to the 2027 palette (warm black, stone, brass).
const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-[transform,background-color,border-color,color,box-shadow] duration-200 ease-out hover:-translate-y-px active:translate-y-0 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#bfb21a] focus-visible:ring-offset-2 focus-visible:ring-offset-[#181715] disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-[#bfb21a] text-[#181715] hover:bg-[#d1c32a] shadow-[0_1px_0_rgba(255,255,255,0.25)_inset,0_8px_24px_-12px_rgba(191,178,26,0.6)]',
        light: 'bg-[#e8e8e3] text-[#181715] hover:bg-white',
        outline: 'border border-[#e8e8e3]/20 bg-transparent text-[#e8e8e3] hover:border-[#e8e8e3]/45 hover:bg-[#e8e8e3]/[0.06]',
        ghost: 'text-[#e8e8e3] hover:bg-[#e8e8e3]/[0.08]',
        link: 'rounded-none px-0 text-[#e8e8e3] underline-offset-4 hover:translate-y-0 hover:underline',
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
