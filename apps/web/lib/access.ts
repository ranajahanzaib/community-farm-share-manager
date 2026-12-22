import { eq } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "./auth";
import { db } from "./db";
import { memberships } from "./schema";
export async function access() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const [member] = await db
    .select()
    .from(memberships)
    .where(eq(memberships.userId, session.user.id))
    .limit(1);
  return member ? { ...member, user: session.user } : null;
}
