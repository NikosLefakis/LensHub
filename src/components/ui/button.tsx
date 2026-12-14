import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold whitespace-nowrap transition-[background-color,transform,opacity] duration-300 ease-spring hover:scale-[1.04] active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-accent text-on-accent hover:bg-accent-strong",
        dark: "bg-ink text-paper hover:bg-ink/85",
        outline: "border-2 border-ink bg-transparent text-ink hover:bg-ink/10",
        ghost: "text-ink hover:bg-ink/10",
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
