"use server";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { isDocument, isImageType, MAX_ATTACHMENT_BYTES, MAX_ATTACHMENTS, safeFileName } from "@/lib/attachments";
import { isLocale } from "@/lib/i18n/config";
import { processImage } from "@/lib/images";
import {
  addMessage,
  findOrCreateConversation,
  getListingSeller,
  isParticipant,
  MAX_MESSAGE_LENGTH,
  type NewAttachment,
} from "@/lib/queries/messages";
import { isRateLimited, limits } from "@/lib/rate-limit";
import { putFile, putImage } from "@/lib/storage";

export type MessageState = { error: "auth" | "invalid" | "own" | "rate" | "file" } | { sent: number } | null;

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

// Validates and stores every attached file; null means at least one was refused, so nothing is sent.
async function storeAttachments(files: File[]): Promise<NewAttachment[] | null> {
  if (files.length > MAX_ATTACHMENTS) return null;
  const stored: NewAttachment[] = [];
  for (const file of files) {
    if (file.size === 0 || file.size > MAX_ATTACHMENT_BYTES) return null;
    const bytes = Buffer.from(await file.arrayBuffer());
    const id = randomUUID();
    if (isImageType(file.type)) {
      const image = await processImage(bytes);
      if (!image) return null;
      await Promise.all([putImage(`${id}/0.webp`, image.full), putImage(`${id}/0-thumb.webp`, image.thumb)]);
      stored.push({ kind: "image", storageKey: `${id}/0`, fileName: safeFileName(file.name), sizeBytes: image.full.length });
    } else if (isDocument(file.name)) {
      await putFile(`files/${id}`, bytes);
      stored.push({ kind: "file", storageKey: `files/${id}`, fileName: safeFileName(file.name), sizeBytes: file.size });
    } else {
      return null;
    }
  }
  return stored;
}

export async function sendMessage(_prev: MessageState, formData: FormData): Promise<MessageState> {
  const locale = String(formData.get("locale"));
  if (!isLocale(locale)) return { error: "invalid" };
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return { error: "auth" };
  if (isRateLimited(`message:${session.user.id}`, limits.message)) return { error: "rate" };

  const conversationId = String(formData.get("targetId"));
  const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  // A message may be only attachments; otherwise it needs text.
  const body = files.length ? z.string().trim().max(MAX_MESSAGE_LENGTH).safeParse(formData.get("body") ?? "") : bodySchema.safeParse(formData.get("body"));
  if (!body.success || !(await isParticipant(conversationId, session.user.id))) return { error: "invalid" };
  const attachments = await storeAttachments(files);
  if (!attachments) return { error: "file" };

  await addMessage(conversationId, session.user.id, body.data, attachments);
  revalidatePath(`/${locale}/messages/${conversationId}`);
  return { sent: Date.now() };
}
