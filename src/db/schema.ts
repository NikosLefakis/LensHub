import { relations } from "drizzle-orm";
import {
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  date,
} from "drizzle-orm/pg-core";
import { user } from "./auth-schema";

export * from "./auth-schema";

export const listingType = pgEnum("listing_type", ["sale", "rent", "trade"]);
export const listingStatus = pgEnum("listing_status", ["active", "closed"]);
export const equipmentStatus = pgEnum("equipment_status", ["owned", "listed", "stolen"]);
export const trackingAction = pgEnum("tracking_action", ["lent", "rented", "sold", "traded", "returned"]);

export const category = pgTable("category", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  name: text("name").notNull().unique(),
  slug: text("slug").notNull().unique(),
});

export const equipment = pgTable(
  "equipment",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    ownerId: text("owner_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    categoryId: integer("category_id").notNull().references(() => category.id),
    name: text("name").notNull(),
    serialNumber: text("serial_number").notNull(),
    description: text("description"),
    status: equipmentStatus("status").notNull().default("owned"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("equipment_serial_idx").on(t.serialNumber), index("equipment_owner_idx").on(t.ownerId)],
);

export const equipmentImage = pgTable("equipment_image", {
  id: uuid("id").primaryKey().defaultRandom(),
  equipmentId: uuid("equipment_id").notNull().references(() => equipment.id, { onDelete: "cascade" }),
  storageKey: text("storage_key").notNull(),
  position: integer("position").notNull().default(0),
});

// One table replaces the legacy items_for_sale / items_for_rent / items_for_trade.
// Prices are stored in euro cents to avoid floating-point errors.
export const listing = pgTable(
  "listing",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    equipmentId: uuid("equipment_id").notNull().references(() => equipment.id, { onDelete: "cascade" }),
    type: listingType("type").notNull(),
    priceCents: integer("price_cents"),
    status: listingStatus("status").notNull().default("active"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("listing_status_type_idx").on(t.status, t.type)],
);

export const trackingEntry = pgTable("tracking_entry", {
  id: uuid("id").primaryKey().defaultRandom(),
  equipmentId: uuid("equipment_id").notNull().references(() => equipment.id, { onDelete: "cascade" }),
  action: trackingAction("action").notNull(),
  actionDate: date("action_date").notNull(),
  returnDate: date("return_date"),
  recipient: text("recipient").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const theftReport = pgTable("theft_report", {
  id: uuid("id").primaryKey().defaultRandom(),
  equipmentId: uuid("equipment_id").notNull().references(() => equipment.id, { onDelete: "cascade" }),
  reporterId: text("reporter_id").notNull().references(() => user.id),
  location: text("location").notNull(),
  description: text("description").notNull(),
  reportedAt: timestamp("reported_at").notNull().defaultNow(),
});

export const conversation = pgTable(
  "conversation",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    listingId: uuid("listing_id").notNull().references(() => listing.id, { onDelete: "cascade" }),
    buyerId: text("buyer_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    sellerId: text("seller_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("conversation_unique_idx").on(t.listingId, t.buyerId)],
);

export const message = pgTable(
  "message",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    conversationId: uuid("conversation_id").notNull().references(() => conversation.id, { onDelete: "cascade" }),
    senderId: text("sender_id").notNull().references(() => user.id, { onDelete: "cascade" }),
    body: text("body").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    readAt: timestamp("read_at"),
  },
  (t) => [index("message_conversation_idx").on(t.conversationId, t.createdAt)],
);

// Photos are re-encoded to webp and served by /api/images; other files are downloaded through
// /api/attachments, which only lets the two people in the conversation fetch them.
export const messageAttachment = pgTable("message_attachment", {
  id: uuid("id").primaryKey().defaultRandom(),
  messageId: uuid("message_id").notNull().references(() => message.id, { onDelete: "cascade" }),
  kind: text("kind", { enum: ["image", "file"] }).notNull(),
  storageKey: text("storage_key").notNull(),
  fileName: text("file_name").notNull(),
  sizeBytes: integer("size_bytes").notNull(),
}, (t) => [index("message_attachment_message_idx").on(t.messageId)]);

export const contactMessage = pgTable("contact_message", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const equipmentRelations = relations(equipment, ({ one, many }) => ({
  owner: one(user, { fields: [equipment.ownerId], references: [user.id] }),
  category: one(category, { fields: [equipment.categoryId], references: [category.id] }),
  images: many(equipmentImage),
  listings: many(listing),
}));

export const listingRelations = relations(listing, ({ one }) => ({
  equipment: one(equipment, { fields: [listing.equipmentId], references: [equipment.id] }),
}));

export const equipmentImageRelations = relations(equipmentImage, ({ one }) => ({
  equipment: one(equipment, { fields: [equipmentImage.equipmentId], references: [equipment.id] }),
}));
