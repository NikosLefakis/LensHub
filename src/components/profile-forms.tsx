"use client";
import { useActionState, useRef, useState, type FormEvent } from "react";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { updateAvatarAction, updateProfileAction, type ProfileState } from "@/app/[locale]/profile/actions";
import { authClient } from "@/lib/auth-client";
import { PROFILE_LIMITS, passwordSchema } from "@/lib/profile-schema";

const field = "mt-1 w-full rounded-2xl border-2 border-ink/20 bg-surface px-3 py-2 font-normal";

type ErrorLabels = { invalid: string; rate: string; image?: string; wrongPassword?: string; mismatch?: string; same?: string };

function Feedback({ state, saved, errors }: { state: ProfileState; saved: string; errors: ErrorLabels }) {
  if (!state) return null;
  if ("saved" in state) return <p role="status" className="text-sm font-bold text-ok">{saved}</p>;
  const message =
    state.error === "rate" ? errors.rate
    : state.error === "image" ? errors.image
    : state.error === "wrongPassword" ? errors.wrongPassword
    : state.error === "mismatch" ? errors.mismatch
    : state.error === "same" ? errors.same
    : errors.invalid;
  return <p role="alert" className="text-sm font-bold text-danger">{message ?? errors.invalid}</p>;
}

export function AvatarForm({ locale, name, avatarKey, labels }: {
  locale: string; name: string; avatarKey: string | null;
  labels: { change: string; help: string; saved: string; invalid: string; rate: string; image: string };
}) {
  const [state, formAction, pending] = useActionState(updateAvatarAction, null);
  const form = useRef<HTMLFormElement>(null);
  return (
    <form ref={form} action={formAction} className="flex flex-wrap items-center gap-5">
      <input type="hidden" name="locale" value={locale} />
      <Avatar name={name} avatarKey={avatarKey} size="xl" />
      <div className="flex flex-col gap-2">
        <label className="inline-flex h-11 cursor-pointer items-center rounded-full bg-ink px-5 text-sm font-bold text-paper focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink">
          {pending ? "…" : labels.change}
          <input
            type="file"
            name="avatar"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            disabled={pending}
            onChange={() => form.current?.requestSubmit()}
          />
        </label>
        <p className="text-xs opacity-70">{labels.help}</p>
        <Feedback state={state} saved={labels.saved} errors={labels} />
      </div>
    </form>
  );
}

export function ProfileForm({ locale, profile, labels }: {
  locale: string;
  profile: { name: string; email: string; nickname: string | null; bio: string | null; city: string | null; birthDate: string | null };
  labels: {
    name: string; nickname: string; nicknameHint: string; bio: string; city: string; birth: string; birthHint: string;
    email: string; emailHint: string; save: string; saved: string; invalid: string; rate: string;
  };
}) {
  const [state, formAction, pending] = useActionState(updateProfileAction, null);
  return (
    <form action={formAction} className="grid gap-4 sm:grid-cols-2">
      <input type="hidden" name="locale" value={locale} />
      <label className="text-sm font-bold">{labels.name}
        <input name="name" required minLength={2} maxLength={PROFILE_LIMITS.name} defaultValue={profile.name} autoComplete="name" className={field} />
      </label>
      <label className="text-sm font-bold">{labels.nickname}
        <input name="nickname" maxLength={PROFILE_LIMITS.nickname} defaultValue={profile.nickname ?? ""} className={field} />
        <span className="mt-1 block text-xs font-normal opacity-70">{labels.nicknameHint}</span>
      </label>
      <label className="text-sm font-bold sm:col-span-2">{labels.bio}
        <textarea name="bio" rows={3} maxLength={PROFILE_LIMITS.bio} defaultValue={profile.bio ?? ""} className={`${field} resize-none`} />
      </label>
      <label className="text-sm font-bold">{labels.city}
        <input name="city" maxLength={PROFILE_LIMITS.city} defaultValue={profile.city ?? ""} autoComplete="address-level2" className={field} />
      </label>
      <label className="text-sm font-bold">{labels.birth}
        <input name="birthDate" type="date" min="1900-01-01" defaultValue={profile.birthDate ?? ""} autoComplete="bday" className={field} />
        <span className="mt-1 block text-xs font-normal opacity-70">{labels.birthHint}</span>
      </label>
      <label className="text-sm font-bold sm:col-span-2">{labels.email}
        <input value={profile.email} readOnly aria-readonly className={`${field} cursor-not-allowed opacity-70`} />
        <span className="mt-1 block text-xs font-normal opacity-70">{labels.emailHint}</span>
      </label>
      <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
        <Feedback state={state} saved={labels.saved} errors={labels} />
        <Button type="submit" disabled={pending} className="ml-auto">{labels.save}</Button>
      </div>
    </form>
  );
}

type PasswordLabels = { current: string; next: string; confirm: string; submit: string; changed: string; invalid: string; wrong: string; mismatch: string; same: string };
type PasswordResult = "changed" | "invalid" | "wrong" | "mismatch" | "same" | null;

// Runs in the browser on purpose: changing the password rotates the session cookie, and a server action
// would re-render this page with the old cookie and briefly show the signed-out view.
export function PasswordForm({ labels }: { labels: PasswordLabels }) {
  const [result, setResult] = useState<PasswordResult>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const parsed = passwordSchema.safeParse({
      currentPassword: data.get("currentPassword") ?? "",
      newPassword: data.get("newPassword") ?? "",
      confirmPassword: data.get("confirmPassword") ?? "",
    });
    if (!parsed.success) {
      const code = parsed.error.issues[0]?.message;
      return setResult(code === "mismatch" ? "mismatch" : code === "same" ? "same" : "invalid");
    }
    setPending(true);
    const { error } = await authClient.changePassword({
      currentPassword: parsed.data.currentPassword,
      newPassword: parsed.data.newPassword,
      revokeOtherSessions: true,
    });
    setPending(false);
    if (error) return setResult("wrong");
    form.reset();
    setResult("changed");
  }

  const message = result && { changed: labels.changed, invalid: labels.invalid, wrong: labels.wrong, mismatch: labels.mismatch, same: labels.same }[result];
  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <label className="text-sm font-bold sm:col-span-2">{labels.current}
        <input name="currentPassword" type="password" required autoComplete="current-password" maxLength={128} className={field} />
      </label>
      <label className="text-sm font-bold">{labels.next}
        <input name="newPassword" type="password" required minLength={8} maxLength={128} autoComplete="new-password" className={field} />
      </label>
      <label className="text-sm font-bold">{labels.confirm}
        <input name="confirmPassword" type="password" required minLength={8} maxLength={128} autoComplete="new-password" className={field} />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-3 sm:col-span-2">
        {message && (
          <p role={result === "changed" ? "status" : "alert"} className={result === "changed" ? "text-sm font-bold text-ok" : "text-sm font-bold text-danger"}>{message}</p>
        )}
        <Button type="submit" disabled={pending} className="ml-auto">{labels.submit}</Button>
      </div>
    </form>
  );
}
