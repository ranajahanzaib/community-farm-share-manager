import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { access } from "../../../lib/access";
import { db } from "../../../lib/db";
import { listHarvest, publishBox } from "../../../lib/harvest";
import { boxes, boxItems } from "../../../lib/schema";
export async function GET(req: Request) {
  const m = await access();
  if (!m) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(req.url).searchParams.get("id");
  if (id) {
    const [box] = await db
      .select()
      .from(boxes)
      .where(and(eq(boxes.id, id), eq(boxes.farmId, m.farmId)));
    if (!box || (m.role !== "admin" && box.status !== "published"))
      return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json(
      await db.select().from(boxItems).where(eq(boxItems.boxId, id)),
    );
  }
  return Response.json(await listHarvest(m));
}
export async function POST(req: Request) {
  const m = await access();
  if (!m || m.role !== "admin")
    return Response.json({ error: "Forbidden" }, { status: 403 });
  const parsed = z
    .object({ id: z.string().min(1).max(100) })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return Response.json({ error: "Invalid request" }, { status: 400 });
  try {
    await publishBox(m, parsed.data.id);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Unable to publish box" }, { status: 409 });
  }
}
export async function PATCH(req: Request) {
  const m = await access();
  if (m?.role !== "admin")
    return Response.json({ error: "Forbidden" }, { status: 403 });
  const parsed = z
    .object({
      id: z.string().min(1).max(100),
      items: z
        .array(
          z.object({
            name: z.string().min(1).max(100),
            quantity: z
              .string()
              .regex(/^(?:[1-9]\d*|0\.\d*[1-9]\d*|[1-9]\d*\.\d+)$/),
            unit: z.string().min(1).max(20),
            category: z.string().min(1).max(40),
          }),
        )
        .min(1)
        .max(100),
    })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return Response.json({ error: "Invalid items" }, { status: 400 });
  try {
    const { reviseDraft } = await import("../../../lib/harvest");
    await reviseDraft(m, parsed.data.id, parsed.data.items);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Draft unavailable" }, { status: 409 });
  }
}
