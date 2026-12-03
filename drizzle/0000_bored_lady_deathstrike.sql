CREATE TABLE `max_feed` (
	`id` integer PRIMARY KEY NOT NULL,
	`payload` text DEFAULT '[]' NOT NULL,
	`updated_at` text,
	`requested_at` text,
	`checked_at` text
);
