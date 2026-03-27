"use client";

import { startTransition, useEffect, useRef, useState } from "react";
import {
  addColumn,
  findCard,
  planCardMove,
  removeCard,
  removeColumn,
  replaceCard,
  replaceColumn,
  sortBoard,
  upsertCard,
} from "@/lib/board-state";
import { boardApi } from "@/lib/api";
import { ACTOR_ID_STORAGE_KEY } from "@/lib/constants";
import { generatePositionBetween } from "@/lib/fractional-indexing";
import { getSocket } from "@/lib/socket";
import { getErrorMessage } from "@/lib/utils";
import { useBoardSocket } from "@/hooks/use-socket";
import { useToast } from "@/hooks/use-toast";
import type {
  BoardColumn,
  BoardData,
  CardCreateRealtimePayload,
  CardDeleteRealtimePayload,
  CardMoveRealtimePayload,
  CardUpdateInput,
  CardUpdateRealtimePayload,
  ColumnCreateRealtimePayload,
  ColumnDeleteRealtimePayload,
} from "@/types/board.types";

interface CreateCardValues {
  columnId: string;
  title: string;
  description: string;
}

function readOrCreateActorId(): string {
  const storedActorId = window.localStorage.getItem(ACTOR_ID_STORAGE_KEY);

  if (storedActorId) {
    return storedActorId;
  }

  const nextActorId = crypto.randomUUID();
  window.localStorage.setItem(ACTOR_ID_STORAGE_KEY, nextActorId);

  return nextActorId;
}

function getLiveSocket() {
  const socket = getSocket();

  if (!socket.connected) {
    socket.connect();
  }

  return socket;
}

export function useBoard(initialBoard: BoardData) {
  const [board, setBoard] = useState<BoardData>(() => sortBoard(initialBoard));
  const [actorId, setActorId] = useState<string | null>(null);
  const boardRef = useRef(board);
  const { toast } = useToast();

  useEffect(() => {
    boardRef.current = board;
  }, [board]);

  useEffect(() => {
    setBoard(sortBoard(initialBoard));
  }, [initialBoard]);

  useEffect(() => {
    setActorId(readOrCreateActorId());
  }, []);

  function ensureActorId(): string {
    if (actorId) {
      return actorId;
    }

    const nextActorId = readOrCreateActorId();
    setActorId(nextActorId);
    return nextActorId;
  }

  function handleCardCreate(payload: CardCreateRealtimePayload): void {
    startTransition(() => {
      setBoard((currentBoard) => upsertCard(currentBoard, payload.card));
    });
  }

  function handleCardUpdate(payload: CardUpdateRealtimePayload): void {
    startTransition(() => {
      setBoard((currentBoard) => upsertCard(currentBoard, payload.card));
    });
  }

  function handleCardDelete(payload: CardDeleteRealtimePayload): void {
    startTransition(() => {
      setBoard((currentBoard) => removeCard(currentBoard, payload.cardId));
    });
  }

  function handleCardMove(payload: CardMoveRealtimePayload): void {
    startTransition(() => {
      setBoard((currentBoard) => upsertCard(currentBoard, payload.card));
    });
  }

  function handleColumnCreate(payload: ColumnCreateRealtimePayload): void {
    startTransition(() => {
      setBoard((currentBoard) => addColumn(currentBoard, payload.column));
    });
  }

  function handleColumnDelete(payload: ColumnDeleteRealtimePayload): void {
    startTransition(() => {
      setBoard((currentBoard) => removeColumn(currentBoard, payload.columnId));
    });
  }

  const { isConnected } = useBoardSocket({
    boardId: board.id,
    actorId,
    onCardCreate: handleCardCreate,
    onCardUpdate: handleCardUpdate,
    onCardDelete: handleCardDelete,
    onCardMove: handleCardMove,
    onColumnCreate: handleColumnCreate,
    onColumnDelete: handleColumnDelete,
  });

  async function createColumn(name: string): Promise<boolean> {
    const trimmedName = name.trim();

    if (!trimmedName) {
      toast("Column name is required.", "error");
      return false;
    }

    const snapshot = structuredClone(boardRef.current) as BoardData;
    const optimisticColumn: BoardColumn = {
      id: `temp-${crypto.randomUUID()}`,
      name: trimmedName,
      boardId: boardRef.current.id,
      createdAt: new Date().toISOString(),
      cards: [],
    };

    setBoard((currentBoard) => addColumn(currentBoard, optimisticColumn));

    try {
      const column = await boardApi.createColumn({
        boardId: boardRef.current.id,
        name: trimmedName,
      });
      const nextActorId = ensureActorId();

      setBoard((currentBoard) => replaceColumn(currentBoard, optimisticColumn.id, column));
      getLiveSocket().emit("column:create", {
        boardId: boardRef.current.id,
        actorId: nextActorId,
        column,
      });

      return true;
    } catch (error) {
      setBoard(snapshot);
      toast(getErrorMessage(error), "error");
      return false;
    }
  }

  async function deleteColumn(columnId: string): Promise<boolean> {
    const snapshot = structuredClone(boardRef.current) as BoardData;
    const column = boardRef.current.columns.find((item) => item.id === columnId);

    if (!column) {
      return false;
    }

    setBoard((currentBoard) => removeColumn(currentBoard, columnId));

    try {
      await boardApi.deleteColumn(columnId);
      const nextActorId = ensureActorId();

      getLiveSocket().emit("column:delete", {
        boardId: boardRef.current.id,
        actorId: nextActorId,
        columnId,
      });

      return true;
    } catch (error) {
      setBoard(snapshot);
      toast(getErrorMessage(error), "error");
      return false;
    }
  }

  async function createCard(values: CreateCardValues): Promise<boolean> {
    const title = values.title.trim();

    if (!title) {
      toast("Card title is required.", "error");
      return false;
    }

    const snapshot = structuredClone(boardRef.current) as BoardData;
    const column = boardRef.current.columns.find((item) => item.id === values.columnId);

    if (!column) {
      toast("Column not found.", "error");
      return false;
    }

    const optimisticCard = {
      id: `temp-${crypto.randomUUID()}`,
      title,
      description: values.description.trim(),
      position: generatePositionBetween(column.cards.at(-1)?.position, null),
      columnId: values.columnId,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setBoard((currentBoard) => upsertCard(currentBoard, optimisticCard));

    try {
      const card = await boardApi.createCard({
        boardId: boardRef.current.id,
        columnId: values.columnId,
        title,
        description: values.description.trim(),
        position: optimisticCard.position,
      });
      const nextActorId = ensureActorId();

      setBoard((currentBoard) => replaceCard(currentBoard, optimisticCard.id, card));
      getLiveSocket().emit("card:create", {
        boardId: boardRef.current.id,
        actorId: nextActorId,
        card,
      });

      return true;
    } catch (error) {
      setBoard(snapshot);
      toast(getErrorMessage(error), "error");
      return false;
    }
  }

  async function updateCard(cardId: string, input: CardUpdateInput): Promise<boolean> {
    const existingCard = findCard(boardRef.current, cardId);

    if (!existingCard) {
      return false;
    }

    const snapshot = structuredClone(boardRef.current) as BoardData;
    const optimisticCard = {
      ...existingCard,
      title: input.title.trim(),
      description: input.description.trim(),
      updatedAt: new Date().toISOString(),
    };

    setBoard((currentBoard) => upsertCard(currentBoard, optimisticCard));

    try {
      const card = await boardApi.updateCard(cardId, input);
      const nextActorId = ensureActorId();

      setBoard((currentBoard) => upsertCard(currentBoard, card));
      getLiveSocket().emit("card:update", {
        boardId: boardRef.current.id,
        actorId: nextActorId,
        card,
      });

      return true;
    } catch (error) {
      setBoard(snapshot);
      toast(getErrorMessage(error), "error");
      return false;
    }
  }

  async function deleteCard(cardId: string): Promise<boolean> {
    const existingCard = findCard(boardRef.current, cardId);

    if (!existingCard) {
      return false;
    }

    const snapshot = structuredClone(boardRef.current) as BoardData;

    setBoard((currentBoard) => removeCard(currentBoard, cardId));

    try {
      await boardApi.deleteCard(cardId);
      const nextActorId = ensureActorId();

      getLiveSocket().emit("card:delete", {
        boardId: boardRef.current.id,
        actorId: nextActorId,
        cardId,
        columnId: existingCard.columnId,
      });

      return true;
    } catch (error) {
      setBoard(snapshot);
      toast(getErrorMessage(error), "error");
      return false;
    }
  }

  async function moveCard(input: {
    cardId: string;
    destinationColumnId: string;
    destinationIndex: number;
  }): Promise<void> {
    const snapshot = structuredClone(boardRef.current) as BoardData;
    const plannedMove = planCardMove(boardRef.current, input);

    if (!plannedMove) {
      return;
    }

    setBoard(plannedMove.board);

    try {
      const savedCard = await boardApi.moveCard({
        boardId: boardRef.current.id,
        cardId: plannedMove.card.id,
        sourceColumnId: plannedMove.sourceColumnId,
        destinationColumnId: plannedMove.destinationColumnId,
        position: plannedMove.position,
      });
      const nextActorId = ensureActorId();

      setBoard((currentBoard) => upsertCard(currentBoard, savedCard));
      getLiveSocket().emit("card:move", {
        boardId: boardRef.current.id,
        actorId: nextActorId,
        cardId: savedCard.id,
        sourceColumnId: plannedMove.sourceColumnId,
        destinationColumnId: savedCard.columnId,
        position: savedCard.position,
        card: savedCard,
      });
    } catch (error) {
      setBoard(snapshot);
      toast(getErrorMessage(error), "error");
    }
  }

  return {
    board,
    isConnected,
    createColumn,
    deleteColumn,
    createCard,
    updateCard,
    deleteCard,
    moveCard,
  };
}
