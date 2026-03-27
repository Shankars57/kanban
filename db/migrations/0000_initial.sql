CREATE TABLE IF NOT EXISTS "boards" (
  "id" text PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS "columns" (
  "id" text PRIMARY KEY NOT NULL,
  "name" text NOT NULL,
  "board_id" text NOT NULL REFERENCES "boards"("id") ON DELETE cascade,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "columns_board_id_idx" ON "columns" ("board_id", "created_at");

CREATE TABLE IF NOT EXISTS "cards" (
  "id" text PRIMARY KEY NOT NULL,
  "title" text NOT NULL,
  "description" text DEFAULT '' NOT NULL,
  "position" text NOT NULL,
  "column_id" text NOT NULL REFERENCES "columns"("id") ON DELETE cascade,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  "updated_at" timestamp with time zone DEFAULT now() NOT NULL
);

CREATE INDEX IF NOT EXISTS "cards_column_position_idx" ON "cards" ("column_id", "position");
