CREATE TABLE "share_week_assignments" (
	"id" text PRIMARY KEY NOT NULL,
	"farmId" text NOT NULL,
	"pickupId" text NOT NULL,
	"subscriptionId" text NOT NULL,
	"userId" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "weekly_box_items" (
	"id" text PRIMARY KEY NOT NULL,
	"boxId" text NOT NULL,
	"name" text NOT NULL,
	"quantity" text NOT NULL,
	"unit" text NOT NULL,
	"category" text NOT NULL,
	"confirmed" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "weekly_boxes" (
	"id" text PRIMARY KEY NOT NULL,
	"farmId" text NOT NULL,
	"pickupId" text NOT NULL,
	"title" text NOT NULL,
	"status" text DEFAULT 'draft' NOT NULL,
	"revision" integer DEFAULT 1 NOT NULL,
	CONSTRAINT "weekly_boxes_pickupId_unique" UNIQUE("pickupId")
);
--> statement-breakpoint
CREATE TABLE "pickup_locations" (
	"id" text PRIMARY KEY NOT NULL,
	"farmId" text NOT NULL,
	"name" text NOT NULL,
	"capacity" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" text PRIMARY KEY NOT NULL,
	"farmId" text NOT NULL,
	"userId" text NOT NULL,
	"message" text NOT NULL,
	"read" boolean DEFAULT false NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notification_outbox" (
	"id" text PRIMARY KEY NOT NULL,
	"notificationId" text NOT NULL,
	"delivered" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "holiday_pauses" (
	"id" text PRIMARY KEY NOT NULL,
	"farmId" text NOT NULL,
	"userId" text NOT NULL,
	"pickupId" text NOT NULL,
	"handling" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pickup_events" (
	"id" text PRIMARY KEY NOT NULL,
	"farmId" text NOT NULL,
	"seasonId" text NOT NULL,
	"locationId" text NOT NULL,
	"startsAt" timestamp NOT NULL,
	"capacity" integer NOT NULL,
	"closed" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "share_plans" (
	"id" text PRIMARY KEY NOT NULL,
	"farmId" text NOT NULL,
	"name" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "seasons" (
	"id" text PRIMARY KEY NOT NULL,
	"farmId" text NOT NULL,
	"name" text NOT NULL,
	"startsAt" timestamp NOT NULL,
	"endsAt" timestamp NOT NULL
);
--> statement-breakpoint
CREATE TABLE "subscriptions" (
	"id" text PRIMARY KEY NOT NULL,
	"farmId" text NOT NULL,
	"userId" text NOT NULL,
	"seasonId" text NOT NULL,
	"planId" text NOT NULL,
	"locationId" text NOT NULL
);
--> statement-breakpoint
ALTER TABLE "share_week_assignments" ADD CONSTRAINT "share_week_assignments_farmId_farms_id_fk" FOREIGN KEY ("farmId") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "share_week_assignments" ADD CONSTRAINT "share_week_assignments_pickupId_pickup_events_id_fk" FOREIGN KEY ("pickupId") REFERENCES "public"."pickup_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "share_week_assignments" ADD CONSTRAINT "share_week_assignments_subscriptionId_subscriptions_id_fk" FOREIGN KEY ("subscriptionId") REFERENCES "public"."subscriptions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "share_week_assignments" ADD CONSTRAINT "share_week_assignments_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "weekly_box_items" ADD CONSTRAINT "weekly_box_items_boxId_weekly_boxes_id_fk" FOREIGN KEY ("boxId") REFERENCES "public"."weekly_boxes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "weekly_boxes" ADD CONSTRAINT "weekly_boxes_farmId_farms_id_fk" FOREIGN KEY ("farmId") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "weekly_boxes" ADD CONSTRAINT "weekly_boxes_pickupId_pickup_events_id_fk" FOREIGN KEY ("pickupId") REFERENCES "public"."pickup_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pickup_locations" ADD CONSTRAINT "pickup_locations_farmId_farms_id_fk" FOREIGN KEY ("farmId") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_farmId_farms_id_fk" FOREIGN KEY ("farmId") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notification_outbox" ADD CONSTRAINT "notification_outbox_notificationId_notifications_id_fk" FOREIGN KEY ("notificationId") REFERENCES "public"."notifications"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "holiday_pauses" ADD CONSTRAINT "holiday_pauses_farmId_farms_id_fk" FOREIGN KEY ("farmId") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "holiday_pauses" ADD CONSTRAINT "holiday_pauses_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "holiday_pauses" ADD CONSTRAINT "holiday_pauses_pickupId_pickup_events_id_fk" FOREIGN KEY ("pickupId") REFERENCES "public"."pickup_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pickup_events" ADD CONSTRAINT "pickup_events_farmId_farms_id_fk" FOREIGN KEY ("farmId") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pickup_events" ADD CONSTRAINT "pickup_events_seasonId_seasons_id_fk" FOREIGN KEY ("seasonId") REFERENCES "public"."seasons"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pickup_events" ADD CONSTRAINT "pickup_events_locationId_pickup_locations_id_fk" FOREIGN KEY ("locationId") REFERENCES "public"."pickup_locations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "share_plans" ADD CONSTRAINT "share_plans_farmId_farms_id_fk" FOREIGN KEY ("farmId") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "seasons" ADD CONSTRAINT "seasons_farmId_farms_id_fk" FOREIGN KEY ("farmId") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_farmId_farms_id_fk" FOREIGN KEY ("farmId") REFERENCES "public"."farms"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_userId_user_id_fk" FOREIGN KEY ("userId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_seasonId_seasons_id_fk" FOREIGN KEY ("seasonId") REFERENCES "public"."seasons"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_planId_share_plans_id_fk" FOREIGN KEY ("planId") REFERENCES "public"."share_plans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_locationId_pickup_locations_id_fk" FOREIGN KEY ("locationId") REFERENCES "public"."pickup_locations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "assignment_unique" ON "share_week_assignments" USING btree ("pickupId","subscriptionId");--> statement-breakpoint
CREATE UNIQUE INDEX "pause_user_pickup" ON "holiday_pauses" USING btree ("userId","pickupId");