import "server-only";

import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "@/db/schema";

declare global {
  var __kanbanPool__: Pool | undefined;
  var __kanbanDb__: NodePgDatabase<typeof schema> | undefined;
}

function getDatabaseUrl(): string {
  const databaseUrl = process.env.DATABASE_URL;

  if (!databaseUrl) {
    throw new Error("DATABASE_URL is missing. Add it to your environment before running the app.");
  }

  return databaseUrl;
}

export function getDb(): NodePgDatabase<typeof schema> {
  if (!globalThis.__kanbanPool__) {
    globalThis.__kanbanPool__ = new Pool({
      connectionString: getDatabaseUrl(),
      max: 10,
    });
  }

  if (!globalThis.__kanbanDb__) {
    globalThis.__kanbanDb__ = drizzle(globalThis.__kanbanPool__, {
      schema,
    });
  }

  return globalThis.__kanbanDb__;
}
