"use client";
import Image from "next/image";
import { useState } from "react";
import { imageUrl } from "@/lib/storage-url";
import { cn } from "@/lib/utils";

export function PhotoGallery({ keys, alt }: { keys: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-tint-sky">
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
