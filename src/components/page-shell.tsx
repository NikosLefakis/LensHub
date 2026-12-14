import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

// One width scale for every page, so edges and rhythm match site-wide.
const widths = { auth: "max-w-md", form: "max-w-xl", content: "max-w-3xl", wide: "max-w-6xl" } as const;

export function PageTitle({ children, className }: { children: ReactNode; className?: string }) {
  return <h1 className={cn("font-display text-4xl font-extrabold tracking-[-0.04em]", className)}>{children}</h1>;
}

type Props = { width?: keyof typeof widths; title?: ReactNode; subtitle?: ReactNode; children: ReactNode; className?: string };

export function PageShell({ width = "content", title, subtitle, children, className }: Props) {
  return (
    <div className={cn("mx-auto w-full px-4 py-10 sm:px-6 sm:py-14", widths[width], className)}>
      {title && (
        <header className="mb-8">
          <PageTitle>{title}</PageTitle>
          {subtitle && <p className="mt-2 text-lg opacity-85">{subtitle}</p>}
        </header>
      )}
      {/* The first block under the title sits flush: the header already provides the gap. */}
      <div className="[&>:first-child]:mt-0">{children}</div>
    </div>
  );
}
