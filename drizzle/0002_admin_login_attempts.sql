CREATE TABLE IF NOT EXISTS "admin_login_attempts" (
  "key" varchar(64) PRIMARY KEY NOT NULL,
  "attempts" integer DEFAULT 0 NOT NULL,
  "window_started_at" timestamptz DEFAULT now() NOT NULL
);
