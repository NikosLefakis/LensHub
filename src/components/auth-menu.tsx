"use client";
import Link from "next/link";
import { AccountMenu } from "@/components/account-menu";
import { buttonVariants } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

type Props = {
  locale: string;
  labels: { login: string; register: string; logout: string; messages: string; equipment: string; profile: string; account: string };
};

export function AuthMenu({ locale, labels }: Props) {
  const { data, isPending } = useSession();

  if (isPending) return <div className="h-10 w-20" aria-hidden />;
  if (data?.user) return <AccountMenu locale={locale} labels={labels} />;
  return (
    <div className="flex items-center gap-1">
      <Link href={`/${locale}/login`} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "h-10")}>{labels.login}</Link>
      <Link href={`/${locale}/register`} className={cn(buttonVariants({ variant: "outline", size: "sm" }), "hidden h-10 lg:inline-flex")}>{labels.register}</Link>
    </div>
  );
}
