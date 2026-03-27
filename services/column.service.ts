import "server-only";

import { eq } from "drizzle-orm";
import { getDb } from "@/db";
import { boards, columns } from "@/db/schema";
import { serializeColumn } from "@/lib/serializers";
import type { BoardColumn, ColumnCreateInput } from "@/types/board.types";

export async function createColumn(input: ColumnCreateInput): Promise<BoardColumn> {
  const db = getDb();
  const trimmedName = input.name.trim();

  if (!trimmedName) {
    throw new Error("Column name is required.");
  }

  const [board] = await db.select().from(boards).where(eq(boards.id, input.boardId)).limit(1);

  if (!board) {
    throw new Error("Board not found.");
  }

  const [column] = await db
    .insert(columns)
    .values({
      id: crypto.randomUUID(),
      name: trimmedName,
      boardId: input.boardId,
    })
    .returning();

  return serializeColumn(column);
}

export async function deleteColumn(
  columnId: string,
): Promise<{ boardId: string; columnId: string }> {
  const db = getDb();
  const [column] = await db.select().from(columns).where(eq(columns.id, columnId)).limit(1);

  if (!column) {
    throw new Error("Column not found.");
  }

  await db.delete(columns).where(eq(columns.id, columnId));

  return {
    boardId: column.boardId,
    columnId: column.id,
  };
}
