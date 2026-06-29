import { z } from "zod";
import { createRouter, adminQuery, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { users, guilds, bannedIps } from "@db/schema";
import { eq, desc } from "drizzle-orm";

export const userRouter = createRouter({
  list: adminQuery.query(async () => {
    const db = getDb();
    return db
      .select({
        id: users.id,
        username: users.username,
        displayName: users.displayName,
        email: users.email,
        avatar: users.avatar,
        age: users.age,
        gender: users.gender,
        role: users.role,
        points: users.points,
        isMuted: users.isMuted,
        mutedUntil: users.mutedUntil,
        isBanned: users.isBanned,
        ipAddress: users.ipAddress,
        profileComplete: users.profileComplete,
        guildId: users.guildId,
        guildName: guilds.name,
        createdAt: users.createdAt,
        lastSignInAt: users.lastSignInAt,
      })
      .from(users)
      .leftJoin(guilds, eq(users.guildId, guilds.id))
      .orderBy(desc(users.createdAt));
  }),

  update: adminQuery
    .input(
      z.object({
        id: z.number(),
        username: z.string().optional(),
        displayName: z.string().optional(),
        gender: z.enum(["male", "female"]).optional(),
        age: z.number().optional(),
        role: z.enum(["user", "supervisor", "admin"]).optional(),
        points: z.number().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const { id, ...data } = input;
      await db
        .update(users)
        .set(data)
        .where(eq(users.id, id));
      return { success: true };
    }),

  resetPassword: adminQuery
    .input(
      z.object({
        id: z.number(),
        newPassword: z.string().min(1),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(users)
        .set({ unionId: `reset_${Date.now()}_${input.id}` })
        .where(eq(users.id, input.id));
      return { success: true };
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(users).where(eq(users.id, input.id));
      return { success: true };
    }),

  banIp: adminQuery
    .input(
      z.object({
        userId: z.number(),
        ip: z.string(),
        reason: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      await db.insert(bannedIps).values({
        ip: input.ip,
        reason: input.reason || "Banned by admin",
        bannedBy: ctx.user.id,
      });
      await db
        .update(users)
        .set({ isBanned: true })
        .where(eq(users.id, input.userId));
      return { success: true };
    }),

  unbanIp: adminQuery
    .input(z.object({ ip: z.string() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(bannedIps).where(eq(bannedIps.ip, input.ip));
      return { success: true };
    }),

  getBannedIps: adminQuery.query(async () => {
    const db = getDb();
    return db.select().from(bannedIps).orderBy(desc(bannedIps.createdAt));
  }),

  me: authedQuery.query((opts) => opts.ctx.user),

  updateProfile: authedQuery
    .input(
      z.object({
        displayName: z.string().optional(),
        age: z.number().min(13).max(120).optional(),
        gender: z.enum(["male", "female"]).optional(),
        avatar: z.string().optional(),
        guildId: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      const updates: Record<string, unknown> = { ...input };

      if (input.age && input.gender && input.avatar) {
        updates.profileComplete = true;
      }

      await db
        .update(users)
        .set(updates)
        .where(eq(users.id, ctx.user.id));

      return { success: true };
    }),
});
