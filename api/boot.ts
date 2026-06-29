import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { HttpBindings } from "@hono/node-server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "./router";
import { createContext } from "./context";
import { env } from "./lib/env";
import { createOAuthCallbackHandler } from "./kimi/auth";
import { Paths } from "@contracts/constants";
import { getDb } from "./queries/connection";
import { bannedIps } from "@db/schema";
import { eq } from "drizzle-orm";

const app = new Hono<{ Bindings: HttpBindings }>();

app.use(bodyLimit({ maxSize: 50 * 1024 * 1024 }));

// IP Ban Middleware - check before everything
app.use("*", async (c, next) => {
  const clientIp =
    c.req.header("x-forwarded-for") ||
    c.req.header("x-real-ip") ||
    "unknown";

  try {
    const db = getDb();
    const banned = await db
      .select()
      .from(bannedIps)
      .where(eq(bannedIps.ip, clientIp))
      .limit(1);

    if (banned.length > 0) {
      return c.html(
        `<html dir="rtl" style="background:#000;margin:0;padding:0;height:100vh;display:flex;align-items:center;justify-content:center;font-family:sans-serif;">
          <body style="background:#000;margin:0;padding:0;text-align:center;">
            <h1 style="color:#00FFFF;font-size:48px;text-shadow:0 0 20px #00FFFF;">403 Forbidden</h1>
            <p style="color:#fff;font-size:20px;">Your IP has been permanently banned from Nexus Kingdom.</p>
          </body>
        </html>`,
        403
      );
    }
  } catch {
    // Continue if DB check fails
  }

  await next();
});

app.get(Paths.oauthCallback, createOAuthCallbackHandler());
app.use("/api/trpc/*", async (c) => {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: c.req.raw,
    router: appRouter,
    createContext,
  });
});
app.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));

export default app;

if (env.isProduction) {
  const { serve } = await import("@hono/node-server");
  const { serveStaticFiles } = await import("./lib/vite");
  serveStaticFiles(app);

  const port = parseInt(process.env.PORT || "3000");
  serve({ fetch: app.fetch, port }, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}
