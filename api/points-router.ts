import { z } from "zod";
import { createRouter, supervisorQuery, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { users, pointLogs } from "@db/schema";
import { eq, desc } from "drizzle-orm";

export const pointsRouter = createRouter({
  add: supervisorQuery
    .input(
      z.object({
        userId: z.number(),
        amount: z.number().min(1),
        reason: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, input.userId))
        .limit(1);

      if (user.length === 0) {
        throw new Error("User not found");
      }

      await db
        .update(users)
        .set({ points: (user[0].points || 0) + input.amount })
        .where(eq(users.id, input.userId));

      await db.insert(pointLogs).values({
        userId: input.userId,
        supervisorId: ctx.user.id,
        amount: input.amount,
        reason: input.reason || "Points added",
      });

      return { success: true };
    }),

  deduct: supervisorQuery
    .input(
      z.object({
        userId: z.number(),
        amount: z.number().min(1),
        reason: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, input.userId))
        .limit(1);

      if (user.length === 0) {
        throw new Error("User not found");
      }

      const newPoints = Math.max(0, (user[0].points || 0) - input.amount);
      await db
        .update(users)
        .set({ points: newPoints })
        .where(eq(users.id, input.userId));

      await db.insert(pointLogs).values({
        userId: input.userId,
        supervisorId: ctx.user.id,
        amount: -input.amount,
        reason: input.reason || "Points deducted",
      });

      return { success: true };
    }),

  logs: supervisorQuery.query(async () => {
    const db = getDb();
    return db
      .select({
        id: pointLogs.id,
        userId: pointLogs.userId,
        supervisorId: pointLogs.supervisorId,
        amount: pointLogs.amount,
        reason: pointLogs.reason,
        createdAt: pointLogs.createdAt,
      })
      .from(pointLogs)
      .orderBy(desc(pointLogs.createdAt));
  }),

  myPoints: authedQuery.query(async ({ ctx }) => {
    return { points: ctx.user.points || 0 };
  }),
});
