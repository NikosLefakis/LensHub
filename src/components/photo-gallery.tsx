"use client";
import Image from "next/image";
import { useRef, useState } from "react";
import { imageUrl } from "@/lib/storage-url";
import { cn } from "@/lib/utils";

export function PhotoGallery({ keys, alt }: { keys: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const lastWheel = useRef(0);
  const drag = useRef(0);
  const last = keys.length - 1;
  const go = (delta: number) => setActive((i) => Math.min(last, Math.max(0, i + delta)));

  // Two-finger horizontal swipe on a touchpad arrives as wheel events; one swipe = one photo.
  const onWheel = (e: React.WheelEvent) => {
    if (Math.abs(e.deltaX) < Math.abs(e.deltaY) || Math.abs(e.deltaX) < 20) return;
    const now = Date.now();
    if (now - lastWheel.current < 450) return;
    lastWheel.current = now;
    go(e.deltaX > 0 ? 1 : -1);
  };

  return (
    <div className="flex flex-col gap-3">
      <div
        className="relative aspect-[4/3] touch-pan-y overflow-hidden rounded-[2rem] bg-tint-sky outline-none"
        tabIndex={keys.length > 1 ? 0 : undefined}
        onWheel={onWheel}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
        onPointerDown={(e) => { drag.current = e.clientX; }}
        onPointerUp={(e) => {
          const dx = e.clientX - drag.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        }}
        style={{ overscrollBehaviorX: "contain" }}
      >
        <Image src={imageUrl(keys[active])} alt={alt} fill unoptimized priority sizes="(min-width: 1024px) 55vw, 100vw" className="object-cover" />
      </div>
      {keys.length > 1 && (
        <ul className="grid grid-cols-5 gap-2">
          {keys.map((key, i) => (
            <li key={key}>
              <button
                type="button"
                onClick={() => setActive(i)}
                aria-label={`${alt} ${i + 1}`}
                aria-current={i === active}
                className={cn(
                  "relative block aspect-square w-full overflow-hidden rounded-2xl border-[3px] transition-transform duration-300 ease-spring hover:scale-105",
                  i === active ? "border-ink" : "border-transparent",
                )}
              >
                <Image src={imageUrl(key, "thumb")} alt="" fill unoptimized sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
