export function freshness(
  daysSincePickup: number,
  storageDays: number,
  condition: "good" | "use-soon" | "used",
) {
  if (condition === "used") return "Used";
  if (condition === "use-soon" || storageDays - daysSincePickup <= 1)
    return "Use soon";
  if (storageDays - daysSincePickup <= 3) return "Use next";
  return "Keeps longer";
}
export function assignWeeks(
  events: { id: string; closed: boolean }[],
  owner: string,
  partner: string,
) {
  let index = 0;
  return events
    .filter((e) => !e.closed)
    .map((e) => ({
      eventId: e.id,
      userId: index++ % 2 === 0 ? owner : partner,
    }));
}
export function matchScore(
  a: { offers: string; wants: string; location: string },
  b: { offers: string; wants: string; location: string },
) {
  if (a.location !== b.location) return 0;
  return (
    1 + Number(a.offers === b.wants) * 3 + Number(b.offers === a.wants) * 3
  );
}
