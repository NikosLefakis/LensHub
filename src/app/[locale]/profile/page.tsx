import { headers } from "next/headers";
import { PageShell } from "@/components/page-shell";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AvatarForm, PasswordForm, ProfileForm } from "@/components/profile-forms";
import { buttonVariants } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { intlLocale, isLocale, type Locale } from "@/lib/i18n/config";
import { getMessages } from "@/lib/i18n/messages";
import { getOwnProfile } from "@/lib/queries/profile";

export default async function ProfilePage({ params }: PageProps<"/[locale]/profile">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getMessages(locale);
  return (
    <PageShell width="content" title={t.profileTitle}>
      <Suspense fallback={<div className="mt-8 h-96 animate-pulse rounded-[1.75rem] bg-sunken" aria-hidden />}>
        <ProfileContent locale={locale} />
      </Suspense>
    </PageShell>
  );
}

async function ProfileContent({ locale }: { locale: Locale }) {
  const t = getMessages(locale);
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    return (
      <div className="mt-8 rounded-[1.75rem] bg-tint-sun p-6">
        <p className="text-lg font-bold">{t.profileLogin}</p>
        <Link href={`/${locale}/login`} className={`${buttonVariants()} mt-4`}>{t.login}</Link>
      </div>
    );
  }
  const profile = await getOwnProfile(session.user.id);
  if (!profile) notFound();
  const since = new Intl.DateTimeFormat(intlLocale[locale], { month: "long", year: "numeric" }).format(profile.createdAt);
  const rate = t.tooMany;

  return (
    <div className="mt-8 flex flex-col gap-5">
      <section className="rounded-[1.75rem] bg-tint-sun p-6">
        <AvatarForm
          locale={locale}
          name={profile.nickname || profile.name}
          avatarKey={profile.avatarKey}
          labels={{ change: t.avatarChange, help: t.avatarHelp, saved: t.saved, invalid: t.profileInvalid, rate, image: t.avatarError }}
        />
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-4 text-sm">
          <span className="opacity-70">{t.memberSince} {since}</span>
          <Link href={`/${locale}/u/${profile.id}`} className="font-bold underline underline-offset-4">{t.viewPublicProfile}</Link>
        </div>
      </section>

      <section className="rounded-[1.75rem] bg-tint-sky p-6">
        <h2 className="font-display text-2xl font-extrabold tracking-tight">{t.profileDetails}</h2>
        <p className="mb-5 mt-1 text-sm opacity-80">{t.profileDetailsText}</p>
        <ProfileForm
          locale={locale}
          profile={{ name: profile.name, email: profile.email, nickname: profile.nickname, bio: profile.bio, city: profile.city, birthDate: profile.birthDate }}
          labels={{
            name: t.fieldFullName, nickname: t.fieldNickname, nicknameHint: t.fieldNicknameHint, bio: t.fieldBio, city: t.fieldCity,
            birth: t.fieldBirth, birthHint: t.fieldBirthHint, email: t.fieldEmail, emailHint: t.fieldEmailHint,
            save: t.save, saved: t.saved, invalid: t.profileInvalid, rate,
          }}
        />
      </section>

      <section className="rounded-[1.75rem] bg-tint-mint p-6">
        <h2 className="font-display text-2xl font-extrabold tracking-tight">{t.passwordTitle}</h2>
        <p className="mb-5 mt-1 text-sm opacity-80">{t.passwordText}</p>
        <PasswordForm
          labels={{
            current: t.currentPassword, next: t.newPassword, confirm: t.confirmPassword, submit: t.changePassword, changed: t.passwordChanged,
            invalid: t.profileInvalid, wrong: t.passwordWrong, mismatch: t.passwordMismatch, same: t.passwordSame,
          }}
        />
      </section>
    </div>
  );
}
