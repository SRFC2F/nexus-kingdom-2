import { z } from "zod";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { stories, users } from "@db/schema";
import { eq, desc, gte } from "drizzle-orm";

export const storyRouter = createRouter({
  list: authedQuery
    .input(z.object({ guildId: z.number() }).optional())
    .query(async ({ input }) => {
      const db = getDb();
      const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

      const conditions = input?.guildId
        ? gte(stories.createdAt, twentyFourHoursAgo)
        : gte(stories.createdAt, twentyFourHoursAgo);

      return db
        .select({
          id: stories.id,
          media: stories.media,
          mediaType: stories.mediaType,
          createdAt: stories.createdAt,
          userId: stories.userId,
          username: users.username,
          avatar: users.avatar,
        })
        .from(stories)
        .leftJoin(users, eq(stories.userId, users.id))
        .where(conditions)
        .orderBy(desc(stories.createdAt));
    }),

  create: authedQuery
    .input(
      z.object({
        media: z.string(),
        mediaType: z.enum(["image", "video"]).default("image"),
        guildId: z.number(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      const [story] = await db.insert(stories).values({
        userId: ctx.user.id,
        guildId: input.guildId,
        media: input.media,
        mediaType: input.mediaType,
      });
      return story;
    }),

  delete: authedQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      if (ctx.user.role === "admin") {
        await db.delete(stories).where(eq(stories.id, input.id));
      } else {
        await db
          .delete(stories)
          .where(eq(stories.id, input.id));
      }
      return { success: true };
    }),
});
