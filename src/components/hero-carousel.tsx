"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const AUTOPLAY_MS = 6000;

type Props = { slides: ReactNode[]; slideLabel: string; className?: string };

// Scroll-snap carousel: swipe, touchpad and keyboard work natively; dots and autoplay sit on top.
export function HeroCarousel({ slides, slideLabel, className }: Props) {
  const track = useRef<HTMLUListElement>(null);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((index: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: index * el.clientWidth, behavior: "smooth" });
  }, []);

  const onScroll = () => {
    const el = track.current;
    if (el) setActive(Math.round(el.scrollLeft / el.clientWidth));
  };

  // Autoplay stops on hover/focus and entirely under reduced motion.
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => goTo((active + 1) % slides.length), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [active, paused, goTo, slides.length]);

  return (
    <div
      className={cn("relative", className)}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <ul
        ref={track}
        onScroll={onScroll}
        className="flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain rounded-[2rem] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-roledescription="carousel"
      >
        {slides.map((slide, i) => (
          <li key={i} className="w-full shrink-0 snap-center" aria-roledescription="slide" aria-label={`${i + 1} / ${slides.length}`}>
            {slide}
          </li>
        ))}
      </ul>
      <div className="absolute bottom-4 right-5 flex gap-1.5">
        {slides.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`${slideLabel} ${i + 1}`}
            aria-current={i === active}
            className={cn("h-2 rounded-full bg-ink transition-all duration-300", i === active ? "w-6" : "w-2 opacity-30 hover:opacity-60")}
          />
        ))}
      </div>
    </div>
  );
}
