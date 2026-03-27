import type { BoardCard, BoardColumn, BoardData } from "@/types/board.types";
import { comparePositions, generatePositionBetween } from "@/lib/fractional-indexing";

function sortCards(cards: BoardCard[]): BoardCard[] {
  return [...cards].sort((left, right) => comparePositions(left.position, right.position));
}

function cloneColumn(column: BoardColumn): BoardColumn {
  return {
    ...column,
    cards: [...column.cards],
  };
}

export function sortBoard(board: BoardData): BoardData {
  return {
    ...board,
    columns: board.columns.map((column) => ({
      ...column,
      cards: sortCards(column.cards),
    })),
  };
}

export function findCard(board: BoardData, cardId: string): BoardCard | undefined {
  return board.columns.flatMap((column) => column.cards).find((card) => card.id === cardId);
}

export function addColumn(board: BoardData, column: BoardColumn): BoardData {
  return {
    ...board,
    columns: [...board.columns, { ...column, cards: sortCards(column.cards ?? []) }],
  };
}

export function replaceColumn(
  board: BoardData,
  temporaryColumnId: string,
  nextColumn: BoardColumn,
): BoardData {
  return {
    ...board,
    columns: board.columns.map((column) =>
      column.id === temporaryColumnId
        ? { ...nextColumn, cards: sortCards(nextColumn.cards ?? []) }
        : column,
    ),
  };
}

export function removeColumn(board: BoardData, columnId: string): BoardData {
  return {
    ...board,
    columns: board.columns.filter((column) => column.id !== columnId),
  };
}

export function upsertCard(board: BoardData, card: BoardCard): BoardData {
  const columns = board.columns.map((column) => {
    const filteredCards = column.cards.filter((existingCard) => existingCard.id !== card.id);

    if (column.id !== card.columnId) {
      return {
        ...column,
        cards: filteredCards,
      };
    }

    return {
      ...column,
      cards: sortCards([...filteredCards, card]),
    };
  });

  return {
    ...board,
    columns,
  };
}

export function replaceCard(
  board: BoardData,
  temporaryCardId: string,
  nextCard: BoardCard,
): BoardData {
  const columns = board.columns.map((column) => {
    const filteredCards = column.cards.filter((card) => card.id !== temporaryCardId);

    if (column.id !== nextCard.columnId) {
      return {
        ...column,
        cards: filteredCards,
      };
    }

    return {
      ...column,
      cards: sortCards([...filteredCards, nextCard]),
    };
  });

  return {
    ...board,
    columns,
  };
}

export function removeCard(board: BoardData, cardId: string): BoardData {
  return {
    ...board,
    columns: board.columns.map((column) => ({
      ...column,
      cards: column.cards.filter((card) => card.id !== cardId),
    })),
  };
}

export interface PlannedMove {
  board: BoardData;
  card: BoardCard;
  position: string;
  sourceColumnId: string;
  destinationColumnId: string;
}

export function planCardMove(
  board: BoardData,
  input: {
    cardId: string;
    destinationColumnId: string;
    destinationIndex: number;
  },
): PlannedMove | null {
  const card = findCard(board, input.cardId);

  if (!card) {
    return null;
  }

  const sourceColumn = board.columns.find((column) => column.id === card.columnId);
  const destinationColumn = board.columns.find(
    (column) => column.id === input.destinationColumnId,
  );

  if (!sourceColumn || !destinationColumn) {
    return null;
  }

  const nextColumns = board.columns.map(cloneColumn);
  const sourceColumnClone = nextColumns.find((column) => column.id === sourceColumn.id);
  const destinationColumnClone = nextColumns.find(
    (column) => column.id === destinationColumn.id,
  );

  if (!sourceColumnClone || !destinationColumnClone) {
    return null;
  }

  sourceColumnClone.cards = sourceColumnClone.cards.filter(
    (existingCard) => existingCard.id !== input.cardId,
  );

  const destinationCards =
    sourceColumnClone.id === destinationColumnClone.id
      ? sourceColumnClone.cards
      : destinationColumnClone.cards;

  const destinationIndex = Math.min(
    Math.max(input.destinationIndex, 0),
    destinationCards.length,
  );
  const previousCard = destinationCards[destinationIndex - 1] ?? null;
  const nextCard = destinationCards[destinationIndex] ?? null;
  const position = generatePositionBetween(previousCard?.position, nextCard?.position);
  const movedCard: BoardCard = {
    ...card,
    columnId: destinationColumnClone.id,
    position,
  };

  destinationCards.splice(destinationIndex, 0, movedCard);

  if (sourceColumnClone.id !== destinationColumnClone.id) {
    destinationColumnClone.cards = sortCards(destinationColumnClone.cards);
  }

  sourceColumnClone.cards = sortCards(sourceColumnClone.cards);

  return {
    board: {
      ...board,
      columns: nextColumns.map((column) => ({
        ...column,
        cards: sortCards(column.cards),
      })),
    },
    card: movedCard,
    position,
    sourceColumnId: sourceColumn.id,
    destinationColumnId: destinationColumn.id,
  };
}
