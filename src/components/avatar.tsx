import Image from "next/image";
import { imageUrl } from "@/lib/storage-url";
import { cn } from "@/lib/utils";

// Literal class names so Tailwind can see them.
const tints = ["bg-tint-sky", "bg-tint-rose", "bg-tint-mint", "bg-tint-sun"] as const;

const sizes = { sm: "size-8 text-xs", md: "size-12 text-base", lg: "size-24 text-3xl", xl: "size-32 text-4xl" } as const;

const initialsOf = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

// The same person always gets the same tint, derived from the name.
const tintFor = (name: string) => tints[[...name].reduce((sum, c) => sum + c.charCodeAt(0), 0) % tints.length];

type Props = { name: string; avatarKey?: string | null; size?: keyof typeof sizes; className?: string };

export function Avatar({ name, avatarKey, size = "md", className }: Props) {
  return (
    <span
      className={cn("relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full font-extrabold", sizes[size], !avatarKey && tintFor(name), className)}
      aria-hidden
    >
      {avatarKey ? <Image src={imageUrl(avatarKey)} alt="" fill unoptimized sizes="128px" className="object-cover" /> : initialsOf(name)}
    </span>
  );
}
