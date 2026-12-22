import {
  boolean,
  integer,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";
export const user = pgTable("user", {
  id: text().primaryKey(),
  name: text().notNull(),
  email: text().notNull().unique(),
  emailVerified: boolean().notNull().default(false),
  image: text(),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp().notNull().defaultNow(),
});
export const session = pgTable("session", {
  id: text().primaryKey(),
  token: text().notNull().unique(),
  expiresAt: timestamp().notNull(),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp().notNull().defaultNow(),
  ipAddress: text(),
  userAgent: text(),
  userId: text()
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});
export const account = pgTable("account", {
  id: text().primaryKey(),
  accountId: text().notNull(),
  providerId: text().notNull(),
  userId: text()
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text(),
  refreshToken: text(),
  idToken: text(),
  accessTokenExpiresAt: timestamp(),
  refreshTokenExpiresAt: timestamp(),
  scope: text(),
  password: text(),
  createdAt: timestamp().notNull().defaultNow(),
  updatedAt: timestamp().notNull().defaultNow(),
});
export const verification = pgTable("verification", {
  id: text().primaryKey(),
  identifier: text().notNull(),
  value: text().notNull(),
  expiresAt: timestamp().notNull(),
  createdAt: timestamp().defaultNow(),
  updatedAt: timestamp().defaultNow(),
});
export const farms = pgTable("farms", {
  id: text().primaryKey(),
  name: text().notNull(),
});
export const memberships = pgTable(
  "farm_memberships",
  {
    farmId: text()
      .notNull()
      .references(() => farms.id),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: text().notNull(),
  },
  (t) => [uniqueIndex("membership_unique").on(t.farmId, t.userId)],
);
export const inventory = pgTable(
  "kitchen_inventory",
  {
    id: text().primaryKey(),
    farmId: text()
      .notNull()
      .references(() => farms.id),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    name: text().notNull(),
    used: boolean().notNull().default(false),
  },
  (t) => [uniqueIndex("inventory_unique").on(t.farmId, t.userId, t.name)],
);
export const listings = pgTable("swap_listings", {
  id: text().primaryKey(),
  farmId: text()
    .notNull()
    .references(() => farms.id),
  ownerId: text()
    .notNull()
    .references(() => user.id),
  produce: text().notNull(),
  remaining: integer().notNull(),
  location: text().notNull(),
});
export const proposals = pgTable("swap_proposals", {
  id: text().primaryKey(),
  listingId: text()
    .notNull()
    .references(() => listings.id),
  requesterId: text()
    .notNull()
    .references(() => user.id),
  status: text().notNull().default("pending"),
  createdAt: timestamp().notNull().defaultNow(),
});
export const seasons = pgTable("seasons", {
  id: text().primaryKey(),
  farmId: text()
    .notNull()
    .references(() => farms.id),
  name: text().notNull(),
  startsAt: timestamp().notNull(),
  endsAt: timestamp().notNull(),
});
export const locations = pgTable("pickup_locations", {
  id: text().primaryKey(),
  farmId: text()
    .notNull()
    .references(() => farms.id),
  name: text().notNull(),
  capacity: integer().notNull(),
});
export const plans = pgTable("share_plans", {
  id: text().primaryKey(),
  farmId: text()
    .notNull()
    .references(() => farms.id),
  name: text().notNull(),
});
export const subscriptions = pgTable("subscriptions", {
  id: text().primaryKey(),
  farmId: text()
    .notNull()
    .references(() => farms.id),
  userId: text()
    .notNull()
    .references(() => user.id),
  seasonId: text()
    .notNull()
    .references(() => seasons.id),
  planId: text()
    .notNull()
    .references(() => plans.id),
  locationId: text()
    .notNull()
    .references(() => locations.id),
});
export const pickups = pgTable("pickup_events", {
  id: text().primaryKey(),
  farmId: text()
    .notNull()
    .references(() => farms.id),
  seasonId: text()
    .notNull()
    .references(() => seasons.id),
  locationId: text()
    .notNull()
    .references(() => locations.id),
  startsAt: timestamp().notNull(),
  capacity: integer().notNull(),
  closed: boolean().notNull().default(false),
});
export const boxes = pgTable("weekly_boxes", {
  id: text().primaryKey(),
  farmId: text()
    .notNull()
    .references(() => farms.id),
  pickupId: text()
    .notNull()
    .references(() => pickups.id)
    .unique(),
  title: text().notNull(),
  status: text().notNull().default("draft"),
  revision: integer().notNull().default(1),
});
export const boxItems = pgTable("weekly_box_items", {
  id: text().primaryKey(),
  boxId: text()
    .notNull()
    .references(() => boxes.id, { onDelete: "cascade" }),
  name: text().notNull(),
  quantity: text().notNull(),
  unit: text().notNull(),
  category: text().notNull(),
  confirmed: boolean().notNull().default(false),
});
export const pauses = pgTable(
  "holiday_pauses",
  {
    id: text().primaryKey(),
    farmId: text()
      .notNull()
      .references(() => farms.id),
    userId: text()
      .notNull()
      .references(() => user.id),
    pickupId: text()
      .notNull()
      .references(() => pickups.id),
    handling: text().notNull(),
    status: text().notNull().default("pending"),
  },
  (t) => [uniqueIndex("pause_user_pickup").on(t.userId, t.pickupId)],
);
export const notifications = pgTable("notifications", {
  id: text().primaryKey(),
  farmId: text()
    .notNull()
    .references(() => farms.id),
  userId: text()
    .notNull()
    .references(() => user.id),
  message: text().notNull(),
  read: boolean().notNull().default(false),
  createdAt: timestamp().notNull().defaultNow(),
});
export const outbox = pgTable("notification_outbox", {
  id: text().primaryKey(),
  notificationId: text()
    .notNull()
    .references(() => notifications.id),
  delivered: boolean().notNull().default(false),
});
export const assignments = pgTable(
  "share_week_assignments",
  {
    id: text().primaryKey(),
    farmId: text()
      .notNull()
      .references(() => farms.id),
    pickupId: text()
      .notNull()
      .references(() => pickups.id),
    subscriptionId: text()
      .notNull()
      .references(() => subscriptions.id),
    userId: text()
      .notNull()
      .references(() => user.id),
  },
  (t) => [uniqueIndex("assignment_unique").on(t.pickupId, t.subscriptionId)],
);
