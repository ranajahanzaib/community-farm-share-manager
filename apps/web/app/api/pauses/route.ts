import { z } from "zod";
import { access } from "../../../lib/access";
import { requestPause } from "../../../lib/harvest";
export async function POST(req: Request) {
  const m = await access();
  if (!m) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const parsed = z
    .object({
      pickupId: z.string().min(1).max(100),
      handling: z.enum(["skip", "donate"]),
    })
    .safeParse(await req.json().catch(() => null));
  if (!parsed.success)
    return Response.json({ error: "Invalid request" }, { status: 400 });
  try {
    await requestPause(m, parsed.data.pickupId, parsed.data.handling);
    return Response.json({ ok: true });
  } catch {
    return Response.json(
      { error: "Pause unavailable or policy requirements not met" },
      { status: 409 },
    );
  }
}
export async function GET() {
  const m = await access();
  if (!m) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { db } = await import("../../../lib/db");
  const { pauses } = await import("../../../lib/schema");
  const { and, eq } = await import("drizzle-orm");
  return Response.json(
    await db
      .select()
      .from(pauses)
      .where(
        and(
          eq(pauses.farmId, m.farmId),
          ...(m.role === "admin" ? [] : [eq(pauses.userId, m.user.id)]),
        ),
      ),
  );
}
export async function PATCH(req: Request) {
  const m = await access();
  if (m?.role !== "admin")
    return Response.json({ error: "Forbidden" }, { status: 403 });
  const p = z
    .object({ id: z.string().min(1).max(100), approve: z.boolean() })
    .safeParse(await req.json().catch(() => null));
  if (!p.success)
    return Response.json({ error: "Invalid request" }, { status: 400 });
  try {
    const { decidePause } = await import("../../../lib/harvest");
    await decidePause(m, p.data.id, p.data.approve);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ error: "Request unavailable" }, { status: 409 });
  }
}
