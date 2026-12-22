import { and, eq, exists } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db } from "./db";
import {
  boxes,
  boxItems,
  notifications,
  outbox,
  pauses,
  pickups,
  subscriptions,
} from "./schema";
type Member = { farmId: string; user: { id: string }; role: string };
export async function listHarvest(m: Member) {
  return db
    .select({
      id: boxes.id,
      pickupId: pickups.id,
      title: boxes.title,
      status: boxes.status,
      revision: boxes.revision,
      startsAt: pickups.startsAt,
      locationId: pickups.locationId,
    })
    .from(boxes)
    .innerJoin(pickups, eq(boxes.pickupId, pickups.id))
    .where(
      and(
        eq(boxes.farmId, m.farmId),
        ...(m.role === "admin"
          ? []
          : [
              eq(boxes.status, "published"),
              exists(
                db
                  .select({ id: subscriptions.id })
                  .from(subscriptions)
                  .where(
                    and(
                      eq(subscriptions.farmId, m.farmId),
                      eq(subscriptions.userId, m.user.id),
                      eq(subscriptions.seasonId, pickups.seasonId),
                      eq(subscriptions.locationId, pickups.locationId),
                    ),
                  ),
              ),
            ]),
      ),
    )
    .orderBy(pickups.startsAt);
}
export async function publishBox(m: Member, id: string) {
  if (m.role !== "admin") throw Error("Forbidden");
  return db.transaction(async (tx) => {
    const [box] = await tx
      .select()
      .from(boxes)
      .where(and(eq(boxes.id, id), eq(boxes.farmId, m.farmId)))
      .for("update");
    if (!box || box.status !== "draft") throw Error("Box is not a draft");
    const items = await tx
      .select()
      .from(boxItems)
      .where(eq(boxItems.boxId, id));
    if (!items.length) throw Error("Add produce before publishing");
    await tx.update(boxes).set({ status: "published" }).where(eq(boxes.id, id));
    const recipients = await tx
      .select({ userId: subscriptions.userId })
      .from(subscriptions)
      .innerJoin(pickups, eq(pickups.seasonId, subscriptions.seasonId))
      .where(
        and(
          eq(pickups.id, box.pickupId),
          eq(subscriptions.farmId, m.farmId),
          eq(subscriptions.locationId, pickups.locationId),
        ),
      );
    for (const userId of new Set(recipients.map((r) => r.userId))) {
      const notificationId = randomUUID();
      await tx
        .insert(notifications)
        .values({
          id: notificationId,
          farmId: m.farmId,
          userId,
          message: "Weekly harvest published: " + box.title,
        });
      await tx.insert(outbox).values({ id: randomUUID(), notificationId });
    }
  });
}
export function pauseEligible(
  startsAt: Date,
  now: Date,
  existing: number,
  closed: boolean,
) {
  return (
    !closed &&
    startsAt.getTime() - now.getTime() >= 7 * 86400000 &&
    existing < 2
  );
}
export async function requestPause(
  m: Member,
  pickupId: string,
  handling: string,
) {
  if (!["skip", "donate"].includes(handling)) throw Error("Invalid handling");
  return db.transaction(async (tx) => {
    const [event] = await tx
      .select()
      .from(pickups)
      .where(and(eq(pickups.id, pickupId), eq(pickups.farmId, m.farmId)))
      .for("update");
    if (!event) throw Error("Pickup unavailable");
    const [sub] = await tx
      .select()
      .from(subscriptions)
      .where(
        and(
          eq(subscriptions.farmId, m.farmId),
          eq(subscriptions.userId, m.user.id),
          eq(subscriptions.seasonId, event.seasonId),
          eq(subscriptions.locationId, event.locationId),
        ),
      )
      .for("update");
    if (!sub) throw Error("Subscription unavailable");
    const existing = await tx
      .select()
      .from(pauses)
      .innerJoin(pickups, eq(pauses.pickupId, pickups.id))
      .where(
        and(eq(pauses.userId, m.user.id), eq(pickups.seasonId, event.seasonId)),
      );
    if (
      !pauseEligible(event.startsAt, new Date(), existing.length, event.closed)
    )
      throw Error(
        "Pause requires seven days notice and is limited to two per season",
      );
    await tx
      .insert(pauses)
      .values({
        id: randomUUID(),
        farmId: m.farmId,
        userId: m.user.id,
        pickupId,
        handling,
      });
  });
}
export async function reviseDraft(
  m: Member,
  id: string,
  items: { name: string; quantity: string; unit: string; category: string }[],
) {
  if (m.role !== "admin") throw Error("Forbidden");
  await db.transaction(async (tx) => {
    const [box] = await tx
      .select()
      .from(boxes)
      .where(and(eq(boxes.id, id), eq(boxes.farmId, m.farmId)))
      .for("update");
    if (!box || box.status !== "draft")
      throw Error("Only drafts can be edited");
    await tx.delete(boxItems).where(eq(boxItems.boxId, id));
    await tx
      .insert(boxItems)
      .values(
        items.map((i) => ({
          ...i,
          id: randomUUID(),
          boxId: id,
          confirmed: false,
        })),
      );
    await tx
      .update(boxes)
      .set({ revision: box.revision + 1 })
      .where(eq(boxes.id, id));
  });
}
export async function decidePause(m: Member, id: string, approve: boolean) {
  if (m.role !== "admin") throw Error("Forbidden");
  await db.transaction(async (tx) => {
    const [p] = await tx
      .select()
      .from(pauses)
      .where(and(eq(pauses.id, id), eq(pauses.farmId, m.farmId)))
      .for("update");
    if (!p || p.status !== "pending") throw Error("Request unavailable");
    const status = approve ? "approved" : "declined";
    await tx.update(pauses).set({ status }).where(eq(pauses.id, id));
    const notificationId = randomUUID();
    await tx
      .insert(notifications)
      .values({
        id: notificationId,
        farmId: m.farmId,
        userId: p.userId,
        message: "Holiday pause " + status,
      });
    await tx.insert(outbox).values({ id: randomUUID(), notificationId });
  });
}
