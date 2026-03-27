import "server-only";

import { asc, eq, inArray } from "drizzle-orm";
import { getDb } from "@/db";
import { boards, cards, columns } from "@/db/schema";
import { DEFAULT_COLUMN_NAMES } from "@/lib/constants";
import { comparePositions } from "@/lib/fractional-indexing";
import { serializeBoardBase, serializeCard, serializeColumn } from "@/lib/serializers";
import { slugToTitle } from "@/lib/utils";
import type { BoardCard, BoardData } from "@/types/board.types";

async function seedDefaultColumns(boardId: string): Promise<void> {
  const db = getDb();
  const existingColumns = await db
    .select({ id: columns.id })
    .from(columns)
    .where(eq(columns.boardId, boardId))
    .limit(1);

  if (existingColumns.length > 0) {
    return;
  }

  await db.insert(columns).values(
    DEFAULT_COLUMN_NAMES.map((name) => ({
      id: crypto.randomUUID(),
      name,
      boardId,
    })),
  );
}

export async function ensureBoard(boardId: string): Promise<void> {
  const db = getDb();
  const existingBoard = await db
    .select({ id: boards.id })
    .from(boards)
    .where(eq(boards.id, boardId))
    .limit(1);

  if (existingBoard.length === 0) {
    await db.insert(boards).values({
      id: boardId,
      name: slugToTitle(boardId) || "Shared Board",
    });
  }

  await seedDefaultColumns(boardId);
}

export async function getBoardById(boardId: string): Promise<BoardData> {
  await ensureBoard(boardId);

  const db = getDb();
  const [board] = await db.select().from(boards).where(eq(boards.id, boardId)).limit(1);

  if (!board) {
    throw new Error("Board not found.");
  }

  const boardColumns = await db
    .select()
    .from(columns)
    .where(eq(columns.boardId, boardId))
    .orderBy(asc(columns.createdAt));
  const columnIds = boardColumns.map((column) => column.id);
  const boardCards = columnIds.length
    ? await db
        .select()
        .from(cards)
        .where(inArray(cards.columnId, columnIds))
        .orderBy(asc(cards.position))
    : [];

  const cardsByColumn = new Map<string, BoardCard[]>();

  for (const card of boardCards) {
    const serializedCard = serializeCard(card);
    const columnCards = cardsByColumn.get(card.columnId) ?? [];
    columnCards.push(serializedCard);
    cardsByColumn.set(card.columnId, columnCards);
  }

  return {
    ...serializeBoardBase(board),
    columns: boardColumns.map((column) =>
      serializeColumn(
        column,
        [...(cardsByColumn.get(column.id) ?? [])].sort((left, right) =>
          comparePositions(left.position, right.position),
        ),
      ),
    ),
  };
}
