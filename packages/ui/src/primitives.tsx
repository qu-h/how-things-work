import { cva, type VariantProps } from "class-variance-authority";
import { clsx, type ClassValue } from "clsx";
import type { ComponentProps } from "react";
import { twMerge } from "tailwind-merge";

export function cn(...values: ClassValue[]) {
  return twMerge(clsx(values));
}

const buttonStyles = cva(
  "inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-lg px-4 py-2 font-semibold leading-snug transition-colors disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-accent text-on-accent hover:bg-accent-hover",
        outline: "border border-line bg-surface text-ink hover:bg-tint",
        ghost: "text-ink hover:bg-tint",
      },
    },
    defaultVariants: { variant: "primary" },
  },
);

export type ButtonProps = ComponentProps<"button"> & VariantProps<typeof buttonStyles>;

export function Button({ variant, className, type = "button", ...props }: ButtonProps) {
  return <button {...props} type={type} className={cn(buttonStyles({ variant }), className)} />;
}

export function IconButton({
  label, children, className, variant = "outline", ...props
}: Omit<ButtonProps, "aria-label"> & { label: string }) {
  return (
    <Button {...props} variant={variant} aria-label={label} title={label} className={cn("px-2", className)}>
      {children}
    </Button>
  );
}

export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} className={cn("rounded-2xl border border-line bg-surface p-5 sm:p-6", className)} />;
}

export function Badge({ className, ...props }: ComponentProps<"span">) {
  return <span {...props} className={cn("inline-flex rounded-full bg-tint px-3 py-1 text-sm font-semibold text-accent", className)} />;
}
