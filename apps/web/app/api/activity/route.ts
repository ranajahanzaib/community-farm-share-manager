import { and, eq } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { access } from "../../../lib/access";
import { db } from "../../../lib/db";
import { inventory } from "../../../lib/schema";
const names = z.enum(["Rainbow chard", "Carrots", "Mixed harvest"]);
export async function GET() {
  const m = await access();
  if (!m) return Response.json([]);
  const rows = await db
    .select()
    .from(inventory)
    .where(
      and(eq(inventory.farmId, m.farmId), eq(inventory.userId, m.user.id)),
    );
  return Response.json(rows.filter((r) => r.used).map((r) => r.name));
}
export async function POST(req: Request) {
  const m = await access();
  if (!m) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = names.safeParse((await req.json().catch(() => null))?.name);
  if (!parsed.success)
    return Response.json({ error: "Invalid produce" }, { status: 400 });
  await db
    .insert(inventory)
    .values({
      id: randomUUID(),
      farmId: m.farmId,
      userId: m.user.id,
      name: parsed.data,
      used: true,
    })
    .onConflictDoUpdate({
      target: [inventory.farmId, inventory.userId, inventory.name],
      set: { used: true },
    });
  return GET();
}
