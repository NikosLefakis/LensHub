import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex h-11 items-center justify-center gap-2 rounded-control px-5 text-sm font-medium whitespace-nowrap transition-[background-color,transform,opacity] duration-200 ease-out-expo active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-accent text-ink hover:bg-accent-strong",
        dark: "bg-ink text-paper hover:bg-ink/85",
        outline: "border border-line bg-surface text-ink hover:bg-sunken",
        ghost: "text-ink hover:bg-sunken",
      },
      size: { default: "", sm: "h-9 px-3.5" },
    },
    defaultVariants: { variant: "primary", size: "default" },
  },
);

export type ButtonVariants = VariantProps<typeof buttonVariants>;

export function Button({
  className, variant, size, ...props
}: React.ComponentProps<"button"> & ButtonVariants) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
