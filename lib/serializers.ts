import { boards, cards, columns } from "@/db/schema";
import type { BoardCard, BoardColumn } from "@/types/board.types";

export function serializeCard(card: typeof cards.$inferSelect): BoardCard {
  return {
    id: card.id,
    title: card.title,
    description: card.description,
    position: card.position,
    columnId: card.columnId,
    createdAt: card.createdAt.toISOString(),
    updatedAt: card.updatedAt.toISOString(),
  };
}

export function serializeColumn(
  column: typeof columns.$inferSelect,
  columnCards: BoardCard[] = [],
): BoardColumn {
  return {
    id: column.id,
    name: column.name,
    boardId: column.boardId,
    createdAt: column.createdAt.toISOString(),
    cards: columnCards,
  };
}

export function serializeBoardBase(board: typeof boards.$inferSelect) {
  return {
    id: board.id,
    name: board.name,
    createdAt: board.createdAt.toISOString(),
  };
}
