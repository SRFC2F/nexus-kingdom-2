import { z } from "zod";
import { createRouter, authedQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { reports, users } from "@db/schema";
import { eq, desc } from "drizzle-orm";

export const reportRouter = createRouter({
  create: authedQuery
    .input(
      z.object({
        targetId: z.number(),
        targetType: z.enum(["message", "comment", "post"]),
        targetContentId: z.number(),
        reason: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      const [report] = await db.insert(reports).values({
        reporterId: ctx.user.id,
        targetId: input.targetId,
        targetType: input.targetType,
        targetContentId: input.targetContentId,
        reason: input.reason,
      });
      return report;
    }),

  list: adminQuery.query(async () => {
    const db = getDb();
    return db
      .select({
        id: reports.id,
        reporterId: reports.reporterId,
        targetId: reports.targetId,
        targetType: reports.targetType,
        targetContentId: reports.targetContentId,
        reason: reports.reason,
        status: reports.status,
        createdAt: reports.createdAt,
        resolvedAt: reports.resolvedAt,
        resolvedBy: reports.resolvedBy,
        reporterName: users.username,
      })
      .from(reports)
      .leftJoin(users, eq(reports.reporterId, users.id))
      .orderBy(desc(reports.createdAt));
  }),

  resolve: adminQuery
    .input(
      z.object({
        id: z.number(),
        action: z.enum(["dismiss", "mute", "ban"]),
        muteDuration: z.number().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      const status =
        input.action === "dismiss"
          ? "dismissed"
          : input.action === "mute"
          ? "muted"
          : "banned";

      await db
        .update(reports)
        .set({
          status,
          resolvedAt: new Date(),
          resolvedBy: ctx.user.id,
        })
        .where(eq(reports.id, input.id));

      const report = await db
        .select()
        .from(reports)
        .where(eq(reports.id, input.id))
        .limit(1);

      if (report.length > 0) {
        if (input.action === "mute") {
          const mutedUntil = input.muteDuration
            ? new Date(Date.now() + input.muteDuration * 60 * 60 * 1000)
            : new Date(Date.now() + 24 * 60 * 60 * 1000);
          await db
            .update(users)
            .set({ isMuted: true, mutedUntil })
            .where(eq(users.id, report[0].targetId));
        } else if (input.action === "ban") {
          await db
            .update(users)
            .set({ isBanned: true })
            .where(eq(users.id, report[0].targetId));
        }
      }

      return { success: true };
    }),
});
