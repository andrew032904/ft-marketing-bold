import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-none font-sans font-semibold uppercase tracking-[0.12em] transition-all focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]",
  {
    variants: {
      variant: {
        accent:
          "bg-ink text-accent-foreground hover:bg-[#222] hover:-translate-y-0.5",
        urgent:
          "bg-ink text-accent-foreground hover:bg-[#222] hover:-translate-y-0.5",
        ghost:
          "border border-ink bg-transparent text-ink hover:bg-ink hover:text-accent-foreground",
      },
      size: {
        sm: "h-10 px-5 text-xs",
        md: "h-12 px-7 text-[13px]",
        lg: "h-14 px-9 text-sm",
      },
    },
    defaultVariants: {
      variant: "accent",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => (
    <button
      ref={ref}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
);
Button.displayName = "Button";

export { Button, buttonVariants };
