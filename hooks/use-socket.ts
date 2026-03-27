"use client";

import { useEffect, useState } from "react";
import { getSocket } from "@/lib/socket";
import type {
  CardCreateRealtimePayload,
  CardDeleteRealtimePayload,
  CardMoveRealtimePayload,
  CardUpdateRealtimePayload,
  ColumnCreateRealtimePayload,
  ColumnDeleteRealtimePayload,
} from "@/types/board.types";

interface UseBoardSocketOptions {
  boardId: string;
  actorId: string | null;
  onCardCreate?: (payload: CardCreateRealtimePayload) => void;
  onCardUpdate?: (payload: CardUpdateRealtimePayload) => void;
  onCardDelete?: (payload: CardDeleteRealtimePayload) => void;
  onCardMove?: (payload: CardMoveRealtimePayload) => void;
  onColumnCreate?: (payload: ColumnCreateRealtimePayload) => void;
  onColumnDelete?: (payload: ColumnDeleteRealtimePayload) => void;
}

export function useBoardSocket({
  boardId,
  actorId,
  onCardCreate,
  onCardUpdate,
  onCardDelete,
  onCardMove,
  onColumnCreate,
  onColumnDelete,
}: UseBoardSocketOptions) {
  const [isConnected, setIsConnected] = useState(() => getSocket().connected);

  useEffect(() => {
    if (!actorId) {
      return;
    }

    const socket = getSocket();

    const emitJoin = () => {
      socket.emit("join_board", {
        boardId,
        actorId,
      });
    };

    const handleConnect = () => {
      setIsConnected(true);
      emitJoin();
    };

    const handleDisconnect = () => {
      setIsConnected(false);
    };

    const handleCardCreate = (payload: CardCreateRealtimePayload) => {
      if (payload.actorId !== actorId) {
        onCardCreate?.(payload);
      }
    };

    const handleCardUpdate = (payload: CardUpdateRealtimePayload) => {
      if (payload.actorId !== actorId) {
        onCardUpdate?.(payload);
      }
    };

    const handleCardDelete = (payload: CardDeleteRealtimePayload) => {
      if (payload.actorId !== actorId) {
        onCardDelete?.(payload);
      }
    };

    const handleCardMove = (payload: CardMoveRealtimePayload) => {
      if (payload.actorId !== actorId) {
        onCardMove?.(payload);
      }
    };

    const handleColumnCreate = (payload: ColumnCreateRealtimePayload) => {
      if (payload.actorId !== actorId) {
        onColumnCreate?.(payload);
      }
    };

    const handleColumnDelete = (payload: ColumnDeleteRealtimePayload) => {
      if (payload.actorId !== actorId) {
        onColumnDelete?.(payload);
      }
    };

    socket.on("connect", handleConnect);
    socket.on("disconnect", handleDisconnect);
    socket.on("card:create", handleCardCreate);
    socket.on("card:update", handleCardUpdate);
    socket.on("card:delete", handleCardDelete);
    socket.on("card:move", handleCardMove);
    socket.on("column:create", handleColumnCreate);
    socket.on("column:delete", handleColumnDelete);

    if (!socket.connected) {
      socket.connect();
    } else {
      emitJoin();
    }

    return () => {
      socket.off("connect", handleConnect);
      socket.off("disconnect", handleDisconnect);
      socket.off("card:create", handleCardCreate);
      socket.off("card:update", handleCardUpdate);
      socket.off("card:delete", handleCardDelete);
      socket.off("card:move", handleCardMove);
      socket.off("column:create", handleColumnCreate);
      socket.off("column:delete", handleColumnDelete);
    };
  }, [
    actorId,
    boardId,
    onCardCreate,
    onCardUpdate,
    onCardDelete,
    onCardMove,
    onColumnCreate,
    onColumnDelete,
  ]);

  return {
    isConnected,
  };
}
