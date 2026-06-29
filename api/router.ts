import { authRouter } from "./auth-router";
import { guildRouter } from "./guild-router";
import { userRouter } from "./user-router";
import { postRouter } from "./post-router";
import { commentRouter } from "./comment-router";
import { messageRouter } from "./message-router";
import { storyRouter } from "./story-router";
import { reportRouter } from "./report-router";
import { pointsRouter } from "./points-router";
import { createRouter, publicQuery } from "./middleware";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  guild: guildRouter,
  user: userRouter,
  post: postRouter,
  comment: commentRouter,
  message: messageRouter,
  story: storyRouter,
  report: reportRouter,
  points: pointsRouter,
});

export type AppRouter = typeof appRouter;
