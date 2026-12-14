"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { isLocale } from "@/lib/i18n/config";
import {
  addMessage,
  findOrCreateConversation,
  getListingSeller,
  isParticipant,
  MAX_MESSAGE_LENGTH,
} from "@/lib/queries/messages";
import { isRateLimited, limits } from "@/lib/rate-limit";

export type MessageState = { error: "auth" | "invalid" | "own" | "rate" } | { sent: number } | null;

const bodySchema = z.string().trim().min(1).max(MAX_MESSAGE_LENGTH);

// First message about a listing: creates the conversation, then opens it.
export async function startConversation(_prev: MessageState, formData: FormData): Promise<MessageState> {
  const locale = String(formData.get("locale"));
  if (!isLocale(locale)) return { error: "invalid" };
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "auth" };
  if (isRateLimited(`message:${session.user.id}`, limits.message)) return { error: "rate" };

  const body = bodySchema.safeParse(formData.get("body"));
  const seller = await getListingSeller(String(formData.get("targetId")));
  if (!body.success || !seller) return { error: "invalid" };
  if (seller.sellerId === session.user.id) return { error: "own" };

  const conversationId = await findOrCreateConversation(String(formData.get("targetId")), session.user.id, seller.sellerId);
  await addMessage(conversationId, session.user.id, body.data);
  redirect(`/${locale}/messages/${conversationId}`);
}

export async function sendMessage(_prev: MessageState, formData: FormData): Promise<MessageState> {
  const locale = String(formData.get("locale"));
  if (!isLocale(locale)) return { error: "invalid" };
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "auth" };
  if (isRateLimited(`message:${session.user.id}`, limits.message)) return { error: "rate" };

  const conversationId = String(formData.get("targetId"));
  const body = bodySchema.safeParse(formData.get("body"));
  if (!body.success || !(await isParticipant(conversationId, session.user.id))) return { error: "invalid" };

  await addMessage(conversationId, session.user.id, body.data);
  revalidatePath(`/${locale}/messages/${conversationId}`);
  return { sent: Date.now() };
}
