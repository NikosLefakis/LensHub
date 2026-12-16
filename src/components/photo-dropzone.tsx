"use client";
import { ImagePlus, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { shrinkImage } from "@/lib/shrink-image";
import { cn } from "@/lib/utils";

const MAX_PHOTOS = 5;
type Labels = { label: string; drop: string; hint: string; remove: string };

// Keeps the real <input type=file> in sync with the chosen files so the form posts them as usual.
export function PhotoDropzone({ labels }: { labels: Labels }) {
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [dragging, setDragging] = useState(false);

  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  function commit(next: File[]) {
    const limited = next.slice(0, MAX_PHOTOS);
    const transfer = new DataTransfer();
    limited.forEach((f) => transfer.items.add(f));
    if (input.current) input.current.files = transfer.files;
    setFiles(limited);
  }

  const add = async (incoming: FileList | null) => {
    if (!incoming) return;
    const images = Array.from(incoming).filter((f) => f.type.startsWith("image/"));
    commit([...files, ...(await Promise.all(images.map(shrinkImage)))]);
  };

  return (
    <div>
      <p className="text-sm font-bold">{labels.label}</p>
      <label
        className={cn(
          "mt-2 flex cursor-pointer flex-col items-center gap-1 rounded-[1.5rem] border-[3px] border-dashed border-ink/30 px-4 py-7 text-center transition-colors focus-within:border-ink hover:border-ink",
          dragging && "border-ink bg-tint-sun",
        )}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => { e.preventDefault(); setDragging(false); add(e.dataTransfer.files); }}
      >
        <ImagePlus className="size-7" aria-hidden />
        <span className="font-bold">{labels.drop}</span>
        <span className="text-sm opacity-70">{labels.hint}</span>
        <input
          ref={input}
          type="file"
          name="photos"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="sr-only"
          onChange={(e) => add(e.target.files)}
        />
      </label>

      {previews.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {previews.map((src, i) => (
            <li key={src} className="relative aspect-square overflow-hidden rounded-2xl bg-sunken">
              {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview */}
              <img src={src} alt="" className="size-full object-cover" />
              <button
                type="button"
                aria-label={labels.remove}
                onClick={() => commit(files.filter((_, j) => j !== i))}
                className="absolute right-1 top-1 grid size-7 place-items-center rounded-full bg-ink text-paper transition-transform duration-300 ease-spring hover:scale-110"
              >
                <X className="size-4" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
