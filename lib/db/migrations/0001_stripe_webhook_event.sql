ALTER TABLE "activity_logs" ADD COLUMN "stripe_webhook_event_id" text;--> statement-breakpoint
ALTER TABLE "activity_logs" ADD CONSTRAINT "activity_logs_stripe_webhook_event_id_unique" UNIQUE("stripe_webhook_event_id");
