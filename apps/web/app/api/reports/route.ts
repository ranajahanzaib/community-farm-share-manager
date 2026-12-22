import { and, count, eq, gte } from "drizzle-orm";
import { access } from "../../../lib/access";
import { db } from "../../../lib/db";
import {
  boxes,
  locations,
  pauses,
  pickups,
  subscriptions,
} from "../../../lib/schema";
export async function GET() {
  const m = await access();
  if (m?.role !== "admin")
    return Response.json({ error: "Forbidden" }, { status: 403 });
  const distribution = await db
    .select({
      location: locations.name,
      subscriptions: count(subscriptions.id),
    })
    .from(locations)
    .leftJoin(
      subscriptions,
      and(
        eq(subscriptions.locationId, locations.id),
        eq(subscriptions.farmId, m.farmId),
      ),
    )
    .where(eq(locations.farmId, m.farmId))
    .groupBy(locations.id, locations.name);
  const [pending] = await db
    .select({ total: count() })
    .from(pauses)
    .where(and(eq(pauses.farmId, m.farmId), eq(pauses.status, "pending")));
  const [upcoming] = await db
    .select({ total: count() })
    .from(pickups)
    .where(
      and(
        eq(pickups.farmId, m.farmId),
        gte(pickups.startsAt, new Date()),
        eq(pickups.closed, false),
      ),
    );
  const [draft] = await db
    .select({ total: count() })
    .from(boxes)
    .where(and(eq(boxes.farmId, m.farmId), eq(boxes.status, "draft")));
  return Response.json({
    distribution,
    pending: pending.total,
    upcoming: upcoming.total,
    draft: draft.total,
  });
}
