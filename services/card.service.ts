import "server-only";

import { and, desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { cards, columns } from "@/db/schema";
import { generatePositionBetween } from "@/lib/fractional-indexing";
import { serializeCard } from "@/lib/serializers";
import type {
  BoardCard,
  CardCreateInput,
  CardMoveInput,
  CardUpdateInput,
} from "@/types/board.types";

export async function createCard(input: CardCreateInput): Promise<BoardCard> {
  const db = getDb();
  const title = input.title.trim();

  if (!title) {
    throw new Error("Card title is required.");
  }

  const [targetColumn] = await db
    .select()
    .from(columns)
    .where(and(eq(columns.id, input.columnId), eq(columns.boardId, input.boardId)))
    .limit(1);

  if (!targetColumn) {
    throw new Error("Column not found.");
  }

  let position = input.position?.trim();

  if (!position) {
    const [lastCard] = await db
      .select()
      .from(cards)
      .where(eq(cards.columnId, input.columnId))
      .orderBy(desc(cards.position))
      .limit(1);

    position = generatePositionBetween(lastCard?.position, null);
  }

  const [card] = await db
    .insert(cards)
    .values({
      id: crypto.randomUUID(),
      title,
      description: input.description.trim(),
      position,
      columnId: input.columnId,
    })
    .returning();

  return serializeCard(card);
}

export async function updateCard(
  cardId: string,
  input: CardUpdateInput,
): Promise<BoardCard> {
  const db = getDb();
  const title = input.title.trim();

  if (!title) {
    throw new Error("Card title is required.");
  }

  const [card] = await db
    .update(cards)
    .set({
      title,
      description: input.description.trim(),
      updatedAt: new Date(),
    })
    .where(eq(cards.id, cardId))
    .returning();

  if (!card) {
    throw new Error("Card not found.");
  }

  return serializeCard(card);
}

export async function deleteCard(
  cardId: string,
): Promise<{ boardId: string; columnId: string; cardId: string }> {
  const db = getDb();
  const [card] = await db.select().from(cards).where(eq(cards.id, cardId)).limit(1);

  if (!card) {
    throw new Error("Card not found.");
  }

  const [column] = await db.select().from(columns).where(eq(columns.id, card.columnId)).limit(1);

  if (!column) {
    throw new Error("Column not found.");
  }

  await db.delete(cards).where(eq(cards.id, cardId));

  return {
    boardId: column.boardId,
    columnId: card.columnId,
    cardId,
  };
}

export async function moveCard(input: CardMoveInput): Promise<BoardCard> {
  const db = getDb();
  const [targetColumn] = await db
    .select()
    .from(columns)
    .where(and(eq(columns.id, input.destinationColumnId), eq(columns.boardId, input.boardId)))
    .limit(1);

  if (!targetColumn) {
    throw new Error("Destination column not found.");
  }

  const [existingCard] = await db.select().from(cards).where(eq(cards.id, input.cardId)).limit(1);

  if (!existingCard) {
    throw new Error("Card not found.");
  }

  const [sourceColumn] = await db
    .select()
    .from(columns)
    .where(eq(columns.id, existingCard.columnId))
    .limit(1);

  if (!sourceColumn || sourceColumn.boardId !== input.boardId) {
    throw new Error("Card does not belong to this board.");
  }

  const [card] = await db
    .update(cards)
    .set({
      columnId: input.destinationColumnId,
      position: input.position,
      updatedAt: new Date(),
    })
    .where(eq(cards.id, input.cardId))
    .returning();

  if (!card) {
    throw new Error("Card not found.");
  }

  return serializeCard(card);
}
