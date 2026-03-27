"use client";

import { io, type Socket } from "socket.io-client";
import type {
  BoardSocketClientToServerEvents,
  BoardSocketServerToClientEvents,
} from "@/types/board.types";

let socket:
  | Socket<BoardSocketServerToClientEvents, BoardSocketClientToServerEvents>
  | null = null;

export function getSocket(): Socket<
  BoardSocketServerToClientEvents,
  BoardSocketClientToServerEvents
> {
  if (!socket) {
    socket = io({
      autoConnect: false,
      transports: ["websocket"],
    });
  }

  return socket;
}
