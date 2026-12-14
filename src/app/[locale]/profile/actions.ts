"use server";
import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { isLocale } from "@/lib/i18n/config";
import { processAvatar } from "@/lib/images";
import { MAX_AVATAR_BYTES, profileSchema } from "@/lib/profile-schema";
import { setAvatar, updateProfile } from "@/lib/queries/profile";
import { isRateLimited, limits } from "@/lib/rate-limit";
import { putImage } from "@/lib/storage";

export type ProfileState = { error: "auth" | "invalid" | "rate" | "image" | "wrongPassword" | "mismatch" | "same" } | { saved: number } | null;

async function requireUser(limit: keyof typeof limits) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { ok: false as const, error: "auth" as const };
  if (isRateLimited(`${limit}:${session.user.id}`, limits[limit])) return { ok: false as const, error: "rate" as const };
  return { ok: true as const, userId: session.user.id };
}

const localeOf = (formData: FormData) => {
  const locale = String(formData.get("locale"));
  return isLocale(locale) ? locale : null;
};

export async function updateProfileAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const locale = localeOf(formData);
  const who = await requireUser("profile");
  if (!locale) return { error: "invalid" };
  if (!who.ok) return { error: who.error };
  const parsed = profileSchema.safeParse({
    name: formData.get("name") ?? "",
    nickname: formData.get("nickname") ?? "",
    bio: formData.get("bio") ?? "",
    city: formData.get("city") ?? "",
    birthDate: formData.get("birthDate") ?? "",
  });
  if (!parsed.success) return { error: "invalid" };
  await updateProfile(who.userId, parsed.data);
  revalidatePath(`/${locale}/profile`);
  revalidatePath(`/${locale}/u/${who.userId}`);
  return { saved: Date.now() };
}

export async function updateAvatarAction(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const locale = localeOf(formData);
  const who = await requireUser("profile");
  if (!locale) return { error: "invalid" };
  if (!who.ok) return { error: who.error };
  const file = formData.get("avatar");
  if (!(file instanceof File) || file.size === 0 || file.size > MAX_AVATAR_BYTES) return { error: "image" };
  const avatar = await processAvatar(Buffer.from(await file.arrayBuffer()));
  if (!avatar) return { error: "image" };
  // A fresh key per upload keeps the immutable cache headers honest.
  const key = randomUUID();
  await putImage(`${key}/0.webp`, avatar);
  await setAvatar(who.userId, `${key}/0`);
  revalidatePath(`/${locale}`, "layout");
  return { saved: Date.now() };
}
