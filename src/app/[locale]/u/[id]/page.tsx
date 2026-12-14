import { MapPin } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Avatar } from "@/components/avatar";
import { PageShell } from "@/components/page-shell";
import { ListingCard } from "@/components/listing-card";
import { intlLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { getListings } from "@/lib/queries/listings";
import { getPublicProfile } from "@/lib/queries/profile";
import { displayName } from "@/lib/profile-schema";

export default function PublicProfilePage({ params }: PageProps<"/[locale]/u/[id]">) {
  // `id` is only known per request, so it is read behind Suspense.
  return (
    <PageShell width="wide">
      <Suspense fallback={<div className="h-72 animate-pulse rounded-[1.75rem] bg-sunken" aria-hidden />}>
        <Profile params={params} />
      </Suspense>
    </PageShell>
  );
}

async function Profile({ params }: { params: PageProps<"/[locale]/u/[id]">["params"] }) {
  const { locale, id } = await params;
  if (!isLocale(locale)) notFound();
  const profile = await getPublicProfile(id);
  if (!profile) notFound();
  const t = getMessages(locale);
  const name = displayName(profile);
  const since = new Intl.DateTimeFormat(intlLocale[locale], { month: "long", year: "numeric" }).format(profile.createdAt);
  return (
    <>
      <header className="flex flex-wrap items-center gap-6 rounded-[1.75rem] bg-tint-sun p-6 sm:p-8">
        <Avatar name={name} avatarKey={profile.avatarKey} size="xl" />
        <div className="min-w-0">
          <h1 className="font-display text-4xl font-extrabold tracking-[-0.04em] sm:text-5xl">{name}</h1>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold opacity-80">
            {profile.city && (
              <span className="inline-flex items-center gap-1"><MapPin className="size-4" aria-hidden />{profile.city}</span>
            )}
            <span>{t.memberSince} {since}</span>
          </p>
          {profile.bio && <p className="mt-3 max-w-prose whitespace-pre-line break-words text-lg">{profile.bio}</p>}
        </div>
      </header>
      <h2 className="mb-5 mt-10 font-display text-3xl font-extrabold tracking-[-0.03em]">{t.sellerListings}</h2>
      <Listings sellerId={profile.id} locale={locale} />
    </>
  );
}

async function Listings({ sellerId, locale }: { sellerId: string; locale: Locale }) {
  const t = getMessages(locale);
  const items = await getListings({ sellerId });
  if (items.length === 0) return <p className="rounded-[1.75rem] bg-tint-sky p-6 font-bold">{t.sellerNoListings}</p>;
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((item, i) => (
        <li key={item.id}><ListingCard item={item} index={i} locale={locale} t={t} /></li>
      ))}
    </ul>
  );
}
