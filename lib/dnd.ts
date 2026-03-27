export const CARD_DRAG_PREFIX = "card";
export const COLUMN_DROP_PREFIX = "column";

export function getCardDragId(cardId: string): string {
  return `${CARD_DRAG_PREFIX}:${cardId}`;
}

export function getColumnDropId(columnId: string): string {
  return `${COLUMN_DROP_PREFIX}:${columnId}`;
}
