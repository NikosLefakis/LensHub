import { and, asc, desc, eq, inArray, isNull, ne, or, sql } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { db, schema } from "@/db";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const { conversation, message, messageAttachment, listing, equipment, user } = schema;

export const MAX_MESSAGE_LENGTH = 2000;

// Finds the buyer's existing conversation about a listing or creates it (one per listing and buyer).
export async function findOrCreateConversation(listingId: string, buyerId: string, sellerId: string) {
  await db.insert(conversation).values({ listingId, buyerId, sellerId }).onConflictDoNothing();
  const [row] = await db
    .select({ id: conversation.id })
    .from(conversation)
    .where(and(eq(conversation.listingId, listingId), eq(conversation.buyerId, buyerId)));
  return row.id;
}

export async function getListingSeller(listingId: string) {
  if (!uuidPattern.test(listingId)) return null;
  const [row] = await db
    .select({ sellerId: equipment.ownerId })
    .from(listing)
    .innerJoin(equipment, eq(listing.equipmentId, equipment.id))
    .where(and(eq(listing.id, listingId), eq(listing.status, "active")));
  return row ?? null;
}

export async function getExistingConversationId(listingId: string, buyerId: string) {
  const [row] = await db
    .select({ id: conversation.id })
    .from(conversation)
    .where(and(eq(conversation.listingId, listingId), eq(conversation.buyerId, buyerId)));
  return row?.id ?? null;
}

export type NewAttachment = { kind: "image" | "file"; storageKey: string; fileName: string; sizeBytes: number };

export async function addMessage(conversationId: string, senderId: string, body: string, attachments: NewAttachment[] = []) {
  const [row] = await db.insert(message).values({ conversationId, senderId, body }).returning({ id: message.id });
  if (attachments.length) await db.insert(messageAttachment).values(attachments.map((a) => ({ ...a, messageId: row.id })));
}

// For the download route: the attachment only if this user is in the conversation it belongs to.
export async function getAttachmentForUser(attachmentId: string, userId: string) {
  if (!uuidPattern.test(attachmentId)) return null;
  const [row] = await db
    .select({ storageKey: messageAttachment.storageKey, fileName: messageAttachment.fileName, kind: messageAttachment.kind })
    .from(messageAttachment)
    .innerJoin(message, eq(messageAttachment.messageId, message.id))
    .innerJoin(conversation, eq(message.conversationId, conversation.id))
    .where(and(eq(messageAttachment.id, attachmentId), or(eq(conversation.buyerId, userId), eq(conversation.sellerId, userId))));
  return row ?? null;
}

export async function isParticipant(conversationId: string, userId: string) {
  if (!uuidPattern.test(conversationId)) return false;
  const [row] = await db
    .select({ id: conversation.id })
    .from(conversation)
    .where(and(eq(conversation.id, conversationId), or(eq(conversation.buyerId, userId), eq(conversation.sellerId, userId))));
  return Boolean(row);
}

export async function getInbox(userId: string) {
  const other = alias(user, "other");
  return db
    .select({
      id: conversation.id,
      listingName: equipment.name,
      otherName: sql<string>`coalesce(nullif(${other.nickname}, ''), ${other.name})`,
      otherAvatarKey: other.avatarKey,
      lastMine: sql<boolean>`coalesce((select m.sender_id = ${userId} from message m where m.conversation_id = ${conversation.id} order by m.created_at desc limit 1), false)`,
      lastBody: sql<string | null>`(select body from message m where m.conversation_id = ${conversation.id} order by m.created_at desc limit 1)`,
      lastAttachment: sql<"image" | "file" | null>`(select a.kind from message m join message_attachment a on a.message_id = m.id where m.conversation_id = ${conversation.id} order by m.created_at desc, a.kind limit 1)`,
      lastAt: sql<Date | null>`(select max(created_at) from message m where m.conversation_id = ${conversation.id})`,
      unread: sql<number>`(select count(*)::int from message m where m.conversation_id = ${conversation.id} and m.sender_id <> ${userId} and m.read_at is null)`,
    })
    .from(conversation)
    .innerJoin(listing, eq(conversation.listingId, listing.id))
    .innerJoin(equipment, eq(listing.equipmentId, equipment.id))
    .innerJoin(other, sql`${other.id} = case when ${conversation.buyerId} = ${userId} then ${conversation.sellerId} else ${conversation.buyerId} end`)
    .where(or(eq(conversation.buyerId, userId), eq(conversation.sellerId, userId)))
    .orderBy(desc(sql`coalesce((select max(created_at) from message m where m.conversation_id = ${conversation.id}), ${conversation.createdAt})`));
}

export async function getThread(conversationId: string, userId: string) {
  if (!(await isParticipant(conversationId, userId))) return null;
  const other = alias(user, "other");
  const [head] = await db
    .select({
      listingId: listing.id,
      listingName: equipment.name,
      listingCover: sql<string | null>`(select storage_key from equipment_image ei where ei.equipment_id = ${equipment.id} and ei.position = 0)`,
      otherId: other.id,
      otherName: sql<string>`coalesce(nullif(${other.nickname}, ''), ${other.name})`,
      otherAvatarKey: other.avatarKey,
    })
    .from(conversation)
    .innerJoin(listing, eq(conversation.listingId, listing.id))
    .innerJoin(equipment, eq(listing.equipmentId, equipment.id))
    .innerJoin(other, sql`${other.id} = case when ${conversation.buyerId} = ${userId} then ${conversation.sellerId} else ${conversation.buyerId} end`)
    .where(eq(conversation.id, conversationId));
  const messages = await db
    .select({ id: message.id, body: message.body, createdAt: message.createdAt, readAt: message.readAt, mine: sql<boolean>`${message.senderId} = ${userId}` })
    .from(message)
    .where(eq(message.conversationId, conversationId))
    .orderBy(asc(message.createdAt));
  const files = messages.length
    ? await db
        .select({ id: messageAttachment.id, messageId: messageAttachment.messageId, kind: messageAttachment.kind, storageKey: messageAttachment.storageKey, fileName: messageAttachment.fileName, sizeBytes: messageAttachment.sizeBytes })
        .from(messageAttachment)
        .where(inArray(messageAttachment.messageId, messages.map((m) => m.id)))
    : [];
  const withFiles = messages.map((m) => ({ ...m, attachments: files.filter((f) => f.messageId === m.id) }));
  // Opening the thread counts as reading what the other person sent.
  await db
    .update(message)
    .set({ readAt: new Date() })
    .where(and(eq(message.conversationId, conversationId), ne(message.senderId, userId), isNull(message.readAt)));
  return { ...head, messages: withFiles };
}

export async function countUnread(userId: string) {
  const [row] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(message)
    .innerJoin(conversation, eq(message.conversationId, conversation.id))
    .where(and(or(eq(conversation.buyerId, userId), eq(conversation.sellerId, userId)), ne(message.senderId, userId), isNull(message.readAt)));
  return row.n;
}
