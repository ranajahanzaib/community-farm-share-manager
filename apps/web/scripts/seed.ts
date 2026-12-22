import { eq } from "drizzle-orm";
import { auth } from "../lib/auth";
import { db, pool } from "../lib/db";
import {
  boxes,
  boxItems,
  farms,
  listings,
  locations,
  memberships,
  pickups,
  plans,
  seasons,
  subscriptions,
  user,
} from "../lib/schema";
async function main() {
  if (process.env.DEMO_MODE !== "true")
    throw Error("Set DEMO_MODE=true to seed development accounts");
  await db
    .insert(farms)
    .values({ id: "willow-creek", name: "Willow Creek Farm" })
    .onConflictDoNothing();
  const password = process.env.DEMO_PASSWORD;
  if (!password || password.length < 12)
    throw Error(
      "Set DEMO_PASSWORD to at least 12 characters for local seed accounts",
    );
  const farmId = "willow-creek";
  const start = new Date();
  start.setUTCHours(14, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() + ((6 - start.getUTCDay() + 7) % 7 || 7));
  const end = new Date(start.getTime() + 23 * 7 * 86400000);
  for (let y = 0; y < 3; y++) {
    const a = new Date(start),
      b = new Date(end);
    a.setUTCFullYear(a.getUTCFullYear() - y);
    b.setUTCFullYear(b.getUTCFullYear() - y);
    await db
      .insert(seasons)
      .values({
        id: "season-" + y,
        farmId,
        name: y === 0 ? "Current harvest" : "Harvest " + a.getUTCFullYear(),
        startsAt: a,
        endsAt: b,
      })
      .onConflictDoNothing();
  }
  const places = ["Riverside Market", "North Barn", "Community Hall"];
  for (let l = 0; l < 3; l++)
    await db
      .insert(locations)
      .values({ id: "location-" + l, farmId, name: places[l], capacity: 60 })
      .onConflictDoNothing();
  for (const name of ["Full share", "Half share"])
    await db
      .insert(plans)
      .values({ id: name, farmId, name })
      .onConflictDoNothing();
  for (let w = 0; w < 24; w++)
    for (let l = 0; l < 3; l++) {
      const id = "pickup-" + w + "-" + l;
      await db
        .insert(pickups)
        .values({
          id,
          farmId,
          seasonId: "season-0",
          locationId: "location-" + l,
          startsAt: new Date(start.getTime() + w * 7 * 86400000),
          capacity: 60,
        })
        .onConflictDoNothing();
      const boxId = "box-" + w + "-" + l;
      await db
        .insert(boxes)
        .values({
          id: boxId,
          farmId,
          pickupId: id,
          title: "Harvest week " + (w + 1),
          status: w === 0 ? "published" : "draft",
        })
        .onConflictDoNothing();
      for (const [n, unit, category] of [
        ["Rainbow chard", "bunch", "Greens"],
        ["Carrots", "lb", "Roots"],
        ["Mixed harvest", "bag", "Seasonal"],
      ]) {
        await db
          .insert(boxItems)
          .values({
            id: boxId + "-" + n,
            boxId,
            name: n,
            quantity: "1",
            unit,
            category,
            confirmed: w === 0,
          })
          .onConflictDoNothing();
      }
    }
  for (let i = 0; i < 121; i++) {
    const email =
      i === 0
        ? "admin@willow.example"
        : i === 1
          ? "alex@willow.example"
          : `member${i}@willow.example`;
    const name =
      i === 0 ? "Farm Administrator" : i === 1 ? "Alex Morgan" : `Member ${i}`;
    let [u] = await db.select().from(user).where(eq(user.email, email));
    if (!u) {
      const result = await auth.api.signUpEmail({
        body: { email, name, password },
      });
      [u] = [result.user as typeof user.$inferSelect];
    }
    await db
      .insert(memberships)
      .values({
        farmId: "willow-creek",
        userId: u.id,
        role: i === 0 ? "admin" : "member",
      })
      .onConflictDoNothing();
    if (i > 0)
      await db
        .insert(subscriptions)
        .values({
          id: "subscription-" + i,
          farmId,
          userId: u.id,
          seasonId: "season-0",
          planId: i % 3 === 0 ? "Half share" : "Full share",
          locationId: "location-" + ((i - 1) % 3),
        })
        .onConflictDoNothing();
    if (i >= 2 && i < 27) {
      await db
        .insert(listings)
        .values({
          id: "seed-listing-" + i,
          farmId: "willow-creek",
          ownerId: u.id,
          produce: ["Carrots", "Rainbow chard", "Beets", "Kale"][i % 4],
          remaining: 1,
          location: "Riverside Market",
        })
        .onConflictDoNothing();
    }
  }
}
main()
  .finally(() => pool.end())
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  });
