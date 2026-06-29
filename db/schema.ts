import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  int,
  bigint,
  boolean,
} from "drizzle-orm/mysql-core";

// ─── Guilds ───
export const guilds = mysqlTable("guilds", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  color: varchar("color", { length: 50 }).default("#00FFFF"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ─── Users ───
export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  username: varchar("username", { length: 255 }).notNull().unique(),
  displayName: varchar("displayName", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  age: int("age"),
  gender: mysqlEnum("gender", ["male", "female"]),
  guildId: bigint("guildId", { mode: "number", unsigned: true }).references(() => guilds.id),
  role: mysqlEnum("role", ["user", "supervisor", "admin"]).default("user").notNull(),
  points: int("points").default(0).notNull(),
  isMuted: boolean("isMuted").default(false),
  mutedUntil: timestamp("mutedUntil"),
  isBanned: boolean("isBanned").default(false),
  ipAddress: varchar("ipAddress", { length: 255 }),
  profileComplete: boolean("profileComplete").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull().$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
});

// ─── Point Logs ───
export const pointLogs = mysqlTable("pointLogs", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull().references(() => users.id),
  supervisorId: bigint("supervisorId", { mode: "number", unsigned: true }).references(() => users.id),
  amount: int("amount").notNull(),
  reason: varchar("reason", { length: 500 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ─── Posts (Imperial Feed) ───
export const posts = mysqlTable("posts", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull().references(() => users.id),
  guildId: bigint("guildId", { mode: "number", unsigned: true }).notNull().references(() => guilds.id),
  content: text("content").notNull(),
  image: text("image"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

// ─── Comments ───
export const comments = mysqlTable("comments", {
  id: serial("id").primaryKey(),
  postId: bigint("postId", { mode: "number", unsigned: true }).notNull().references(() => posts.id),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull().references(() => users.id),
  content: text("content").notNull(),
  image: text("image"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ─── Stories (24h auto-prune) ───
export const stories = mysqlTable("stories", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull().references(() => users.id),
  guildId: bigint("guildId", { mode: "number", unsigned: true }).notNull().references(() => guilds.id),
  media: text("media").notNull(),
  mediaType: mysqlEnum("mediaType", ["image", "video"]).default("image").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ─── Messages (DMs) ───
export const messages = mysqlTable("messages", {
  id: serial("id").primaryKey(),
  senderId: bigint("senderId", { mode: "number", unsigned: true }).notNull().references(() => users.id),
  receiverId: bigint("receiverId", { mode: "number", unsigned: true }).notNull().references(() => users.id),
  content: text("content"),
  audioUrl: text("audioUrl"),
  imageUrl: text("imageUrl"),
  isRead: boolean("isRead").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ─── Reports ───
export const reports = mysqlTable("reports", {
  id: serial("id").primaryKey(),
  reporterId: bigint("reporterId", { mode: "number", unsigned: true }).notNull().references(() => users.id),
  targetId: bigint("targetId", { mode: "number", unsigned: true }).notNull().references(() => users.id),
  targetType: mysqlEnum("targetType", ["message", "comment", "post"]).notNull(),
  targetContentId: bigint("targetContentId", { mode: "number", unsigned: true }).notNull(),
  reason: varchar("reason", { length: 500 }),
  status: mysqlEnum("status", ["pending", "dismissed", "muted", "banned"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  resolvedAt: timestamp("resolvedAt"),
  resolvedBy: bigint("resolvedBy", { mode: "number", unsigned: true }).references(() => users.id),
});

// ─── Banned IPs ───
export const bannedIps = mysqlTable("bannedIps", {
  id: serial("id").primaryKey(),
  ip: varchar("ip", { length: 255 }).notNull().unique(),
  reason: varchar("reason", { length: 500 }),
  bannedBy: bigint("bannedBy", { mode: "number", unsigned: true }).references(() => users.id),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ─── Notifications ───
export const notifications = mysqlTable("notifications", {
  id: serial("id").primaryKey(),
  userId: bigint("userId", { mode: "number", unsigned: true }).notNull().references(() => users.id),
  type: mysqlEnum("type", ["points", "mention", "message", "story", "report"]).notNull(),
  content: varchar("content", { length: 500 }).notNull(),
  isRead: boolean("isRead").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ─── Type Exports ───
export type Guild = typeof guilds.$inferSelect;
export type InsertGuild = typeof guilds.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type PointLog = typeof pointLogs.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type Comment = typeof comments.$inferSelect;
export type Story = typeof stories.$inferSelect;
export type Message = typeof messages.$inferSelect;
export type Report = typeof reports.$inferSelect;
export type BannedIp = typeof bannedIps.$inferSelect;
export type Notification = typeof notifications.$inferSelect;
