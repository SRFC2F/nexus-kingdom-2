import { z } from "zod";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { posts, users } from "@db/schema";
import { eq, desc, and } from "drizzle-orm";

export const postRouter = createRouter({
  list: authedQuery
    .input(z.object({ guildId: z.number() }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      const conditions = input?.guildId
        ? eq(posts.guildId, input.guildId)
        : undefined;

      const postsList = await db
        .select({
          id: posts.id,
          content: posts.content,
          image: posts.image,
          createdAt: posts.createdAt,
          userId: posts.userId,
          guildId: posts.guildId,
          username: users.username,
          displayName: users.displayName,
          avatar: users.avatar,
        })
        .from(posts)
        .leftJoin(users, eq(posts.userId, users.id))
        .where(conditions)
        .orderBy(desc(posts.createdAt));

      return postsList;
    }),

  create: authedQuery
    .input(
      z.object({
        content: z.string().min(1).max(5000),
        image: z.string().optional(),
        guildId: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.isMuted) {
        throw new Error("You are muted and cannot post");
      }
      const db = getDb();
      const [post] = await db.insert(posts).values({
        userId: ctx.user.id,
        guildId: input.guildId,
        content: input.content,
        image: input.image,
      });
      return post;
    }),

  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      if (ctx.user.role === "admin") {
        await db.delete(posts).where(eq(posts.id, input.id));
      } else {
        await db
          .delete(posts)
          .where(and(eq(posts.id, input.id), eq(posts.userId, ctx.user.id)));
      }
      return { success: true };
    }),
});
