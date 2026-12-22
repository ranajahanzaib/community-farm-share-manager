import { eq } from "drizzle-orm";
import { z } from "zod";
import { access } from "../../../lib/access";
import { db } from "../../../lib/db";
import { accept, propose } from "../../../lib/market";
import { listings } from "../../../lib/schema";
export async function GET() {
  const m = await access();
  if (!m) return Response.json({ error: "Unauthorized" }, { status: 401 });
  return Response.json(
    await db
      .select({
        id: listings.id,
        produce: listings.produce,
        remaining: listings.remaining,
        location: listings.location,
      })
      .from(listings)
      .where(eq(listings.farmId, m.farmId)),
  );
}
export async function POST(req: Request) {
  const m = await access();
  if (!m) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = z
    .object({
      action: z.enum(["propose", "accept"]),
      id: z.string().min(1).max(100),
    })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return Response.json({ error: "Invalid request" }, { status: 400 });
  try {
    await (parsed.data.action === "propose" ? propose : accept)(
      m.farmId,
      m.user.id,
      parsed.data.id,
    );
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Exchange unavailable" }, { status: 409 });
  }
}
