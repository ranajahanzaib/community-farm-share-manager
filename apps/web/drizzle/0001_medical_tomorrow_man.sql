CREATE TABLE "swap_proposals" (
	"id" text PRIMARY KEY NOT NULL,
	"listingId" text NOT NULL,
	"requesterId" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "swap_proposals" ADD CONSTRAINT "swap_proposals_listingId_swap_listings_id_fk" FOREIGN KEY ("listingId") REFERENCES "public"."swap_listings"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "swap_proposals" ADD CONSTRAINT "swap_proposals_requesterId_user_id_fk" FOREIGN KEY ("requesterId") REFERENCES "public"."user"("id") ON DELETE no action ON UPDATE no action;