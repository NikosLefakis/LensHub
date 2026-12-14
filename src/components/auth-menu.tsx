"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buttonVariants } from "@/components/ui/button";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Props = { locale: string; labels: { login: string; register: string; logout: string; messages: string; equipment: string } };

export function AuthMenu({ locale, labels }: Props) {
  const { data, isPending } = useSession();
  const router = useRouter();

  if (isPending) return <div className="h-9 w-24" aria-hidden />;

  if (data?.user) {
    return (
      <div className="flex items-center gap-2">
        <Link href={`/${locale}/equipment`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "hidden lg:inline-flex")}>{labels.equipment}</Link>
        <Link href={`/${locale}/messages`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>{labels.messages}</Link>
        <span className="hidden max-w-32 truncate text-sm font-medium sm:inline">{data.user.name}</span>
        <button
          type="button"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          onClick={async () => { await signOut(); router.refresh(); }}
        >
          {labels.logout}
        </button>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1.5">
      <Link href={`/${locale}/login`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}>{labels.login}</Link>
      <Link href={`/${locale}/register`} className={cn(buttonVariants({ variant: "dark", size: "sm" }), "hidden 2xl:inline-flex")}>{labels.register}</Link>
    </div>
  );
}
