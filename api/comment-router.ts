import { z } from "zod";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { comments, users } from "@db/schema";
import { eq, desc } from "drizzle-orm";

export const commentRouter = createRouter({
  list: authedQuery
    .input(z.object({ postId: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      return db
        .select({
          id: comments.id,
          content: comments.content,
          image: comments.image,
          createdAt: comments.createdAt,
          userId: comments.userId,
          username: users.username,
          displayName: users.displayName,
          avatar: users.avatar,
        })
        .from(comments)
        .leftJoin(users, eq(comments.userId, users.id))
        .where(eq(comments.postId, input.postId))
        .orderBy(desc(comments.createdAt));
    }),

  create: authedQuery
    .input(
      z.object({
        postId: z.number(),
        content: z.string().min(1).max(3000),
        image: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.isMuted) {
        throw new Error("You are muted and cannot comment");
      }
      const db = getDb();
      const [comment] = await db.insert(comments).values({
        postId: input.postId,
        userId: ctx.user.id,
        content: input.content,
        image: input.image,
      });
      return comment;
    }),

  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      if (ctx.user.role === "admin") {
        await db.delete(comments).where(eq(comments.id, input.id));
      } else {
        await db
          .delete(comments)
          .where(eq(comments.id, input.id));
      }
      return { success: true };
    }),
});
