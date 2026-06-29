import { z } from "zod";
import { createRouter, authedQuery } from "./middleware";
import { getDb } from "./queries/connection";
import { messages, users } from "@db/schema";
import { eq, desc, or, and } from "drizzle-orm";

export const messageRouter = createRouter({
  conversations: authedQuery.query(async ({ ctx }) => {
    const db = getDb();
    const allMessages = await db
      .select({
        id: messages.id,
        senderId: messages.senderId,
        receiverId: messages.receiverId,
        content: messages.content,
        audioUrl: messages.audioUrl,
        imageUrl: messages.imageUrl,
        isRead: messages.isRead,
        createdAt: messages.createdAt,
        senderName: users.username,
        senderAvatar: users.avatar,
      })
      .from(messages)
      .leftJoin(users, eq(messages.senderId, users.id))
      .where(
        or(
          eq(messages.senderId, ctx.user.id),
          eq(messages.receiverId, ctx.user.id)
        )
      )
      .orderBy(desc(messages.createdAt));

    const conversationMap = new Map();
    for (const msg of allMessages) {
      const otherId =
        msg.senderId === ctx.user.id ? msg.receiverId : msg.senderId;
      if (!conversationMap.has(otherId)) {
        conversationMap.set(otherId, msg);
      }
    }

    return Array.from(conversationMap.values());
  }),

  thread: authedQuery
    .input(z.object({ userId: z.number() }))
    .query(async ({ input, ctx }) => {
      const db = getDb();
      return db
        .select({
          id: messages.id,
          senderId: messages.senderId,
          receiverId: messages.receiverId,
          content: messages.content,
          audioUrl: messages.audioUrl,
          imageUrl: messages.imageUrl,
          isRead: messages.isRead,
          createdAt: messages.createdAt,
          senderName: users.username,
          senderAvatar: users.avatar,
        })
        .from(messages)
        .leftJoin(users, eq(messages.senderId, users.id))
        .where(
          or(
            and(
              eq(messages.senderId, ctx.user.id),
              eq(messages.receiverId, input.userId)
            ),
            and(
              eq(messages.senderId, input.userId),
              eq(messages.receiverId, ctx.user.id)
            )
          )
        )
        .orderBy(messages.createdAt);
    }),

  send: authedQuery
    .input(
      z.object({
        receiverId: z.number(),
        content: z.string().optional(),
        audioUrl: z.string().optional(),
        imageUrl: z.string().optional(),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (ctx.user.isMuted) {
        throw new Error("You are muted and cannot send messages");
      }
      const db = getDb();
      const [message] = await db.insert(messages).values({
        senderId: ctx.user.id,
        receiverId: input.receiverId,
        content: input.content || null,
        audioUrl: input.audioUrl || null,
        imageUrl: input.imageUrl || null,
      });
      return message;
    }),

  markRead: authedQuery
    .input(z.object({ senderId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const db = getDb();
      await db
        .update(messages)
        .set({ isRead: true })
        .where(
          and(
            eq(messages.senderId, input.senderId),
            eq(messages.receiverId, ctx.user.id)
          )
        );
      return { success: true };
    }),
});
