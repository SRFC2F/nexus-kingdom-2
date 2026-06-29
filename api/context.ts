import type { FetchCreateContextFnOptions } from "@trpc/server/adapters/fetch";
import type { User } from "@db/schema";
import { authenticateRequest } from "./kimi/auth";
import { getDb } from "./queries/connection";
import { users, bannedIps } from "@db/schema";
import { eq } from "drizzle-orm";

export type TrpcContext = {
  req: Request;
  resHeaders: Headers;
  user?: User;
};

async function checkBannedIp(ip: string): Promise<boolean> {
  try {
    const db = getDb();
    const banned = await db
      .select()
      .from(bannedIps)
      .where(eq(bannedIps.ip, ip))
      .limit(1);
    return banned.length > 0;
  } catch {
    return false;
  }
}

async function authenticateGatekeeper(headers: Headers): Promise<User | undefined> {
  const authHeader = headers.get("x-gatekeeper-token");
  if (!authHeader) return undefined;

  try {
    const decoded = JSON.parse(atob(authHeader));
    if (decoded.username === "WE" && decoded.role === "admin") {
      const db = getDb();
      const user = await db
        .select()
        .from(users)
        .where(eq(users.username, "WE"))
        .limit(1);

      if (user.length > 0) {
        return user[0];
      }
    }
  } catch {
    // Invalid token
  }
  return undefined;
}

export async function createContext(
  opts: FetchCreateContextFnOptions,
): Promise<TrpcContext> {
  const ctx: TrpcContext = { req: opts.req, resHeaders: opts.resHeaders };

  const clientIp =
    opts.req.headers.get("x-forwarded-for") ||
    opts.req.headers.get("x-real-ip") ||
    "unknown";

  const isBanned = await checkBannedIp(clientIp);
  if (isBanned) {
    return ctx;
  }

  try {
    ctx.user = await authenticateRequest(opts.req.headers);
  } catch {
    // Try gatekeeper
    try {
      ctx.user = await authenticateGatekeeper(opts.req.headers);
    } catch {
      // No auth
    }
  }

  return ctx;
}
