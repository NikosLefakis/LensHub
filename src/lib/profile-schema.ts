import { z } from "zod";

export const PROFILE_LIMITS = { name: 60, nickname: 30, bio: 280, city: 60 } as const;
export const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
export const MIN_PASSWORD_LENGTH = 8;

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v));

const isoDate = z
  .string()
  .trim()
  .transform((v) => (v === "" ? null : v))
  .refine((v) => v === null || (/^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v))), "date")
  .refine((v) => v === null || (v >= "1900-01-01" && v <= new Date().toISOString().slice(0, 10)), "range");

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(PROFILE_LIMITS.name),
  nickname: optionalText(PROFILE_LIMITS.nickname),
  bio: optionalText(PROFILE_LIMITS.bio),
  city: optionalText(PROFILE_LIMITS.city),
  birthDate: isoDate,
});

export const passwordSchema = z
  .object({
    currentPassword: z.string().min(1).max(128),
    newPassword: z.string().min(MIN_PASSWORD_LENGTH).max(128),
    confirmPassword: z.string(),
  })
  .refine((v) => v.newPassword === v.confirmPassword, { path: ["confirmPassword"], message: "mismatch" })
  .refine((v) => v.newPassword !== v.currentPassword, { path: ["newPassword"], message: "same" });

// The name other people see: the nickname if there is one.
export const displayName = (u: { name: string; nickname: string | null }) => u.nickname?.trim() || u.name;
