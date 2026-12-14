import { eq } from "drizzle-orm";
import { db, schema } from "@/db";

const { user } = schema;

const uuidLike = /^[A-Za-z0-9_-]{1,64}$/;

// Everything the owner may see and edit (includes the private date of birth).
export async function getOwnProfile(userId: string) {
  const [row] = await db
    .select({
      id: user.id,
      name: user.name,
      email: user.email,
      nickname: user.nickname,
      bio: user.bio,
      city: user.city,
      birthDate: user.birthDate,
      avatarKey: user.avatarKey,
      createdAt: user.createdAt,
    })
    .from(user)
    .where(eq(user.id, userId));
  return row ?? null;
}

// Public view: never exposes email or date of birth.
export async function getPublicProfile(userId: string) {
  if (!uuidLike.test(userId)) return null;
  const [row] = await db
    .select({ id: user.id, name: user.name, nickname: user.nickname, bio: user.bio, city: user.city, avatarKey: user.avatarKey, createdAt: user.createdAt })
    .from(user)
    .where(eq(user.id, userId));
  return row ?? null;
}

export type ProfileUpdate = { name: string; nickname: string | null; bio: string | null; city: string | null; birthDate: string | null };

export async function updateProfile(userId: string, data: ProfileUpdate) {
  await db.update(user).set({ ...data, updatedAt: new Date() }).where(eq(user.id, userId));
}

export async function setAvatar(userId: string, avatarKey: string) {
  await db.update(user).set({ avatarKey, updatedAt: new Date() }).where(eq(user.id, userId));
}
