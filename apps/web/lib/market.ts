import { and, eq, sql } from "drizzle-orm";
import { randomUUID } from "node:crypto";
import { db } from "./db";
import { listings, proposals } from "./schema";
export async function propose(
  farmId: string,
  userId: string,
  listingId: string,
) {
  return db.transaction(async (tx) => {
    const [listing] = await tx
      .select()
      .from(listings)
      .where(and(eq(listings.id, listingId), eq(listings.farmId, farmId)))
      .for("update");
    if (!listing || listing.ownerId === userId || listing.remaining < 1)
      throw Error("Listing unavailable");
    const [existing] = await tx
      .select()
      .from(proposals)
      .where(
        and(
          eq(proposals.listingId, listingId),
          eq(proposals.requesterId, userId),
          eq(proposals.status, "pending"),
        ),
      );
    if (existing) throw Error("Proposal already pending");
    await tx
      .insert(proposals)
      .values({ id: randomUUID(), listingId, requesterId: userId });
  });
}
export async function accept(
  farmId: string,
  userId: string,
  proposalId: string,
) {
  return db.transaction(async (tx) => {
    const [p] = await tx
      .select()
      .from(proposals)
      .where(eq(proposals.id, proposalId))
      .for("update");
    if (!p || p.status !== "pending") throw Error("Proposal unavailable");
    const updated = await tx
      .update(listings)
      .set({ remaining: sql`${listings.remaining} - 1` })
      .where(
        and(
          eq(listings.id, p.listingId),
          eq(listings.farmId, farmId),
          eq(listings.ownerId, userId),
          sql`${listings.remaining} > 0`,
        ),
      )
      .returning();
    if (!updated.length) throw Error("Listing unavailable");
    await tx
      .update(proposals)
      .set({ status: "accepted" })
      .where(eq(proposals.id, p.id));
  });
}
