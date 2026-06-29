import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { guilds } from "@db/schema";
import { eq } from "drizzle-orm";

export const guildRouter = createRouter({
  list: publicQuery.query(async () => {
    const db = getDb();
    return db.select().from(guilds);
  }),

  create: adminQuery
    .input(
      z.object({
        name: z.string().min(1).max(255),
        description: z.string().optional(),
        color: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      const [guild] = await db.insert(guilds).values({
        name: input.name,
        description: input.description,
        color: input.color || "#00FFFF",
      });
      return guild;
    }),

  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      await db.delete(guilds).where(eq(guilds.id, input.id));
      return { success: true };
    }),
});
