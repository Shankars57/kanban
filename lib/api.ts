"use client";

import type {
  ApiError,
  ApiResponse,
  BoardCard,
  BoardColumn,
  BoardData,
  CardCreateInput,
  CardMoveInput,
  CardUpdateInput,
  ColumnCreateInput,
} from "@/types/board.types";

async function request<T>(input: string, init?: RequestInit): Promise<T> {
  const response = await fetch(input, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });

  const payload = (await response.json().catch(() => null)) as
    | ApiResponse<T>
    | ApiError
    | null;

  if (!response.ok) {
    throw new Error(
      payload && "message" in payload
        ? payload.message
        : "Request failed. Please try again.",
    );
  }

  if (!payload || !("data" in payload)) {
    throw new Error("The server returned an unexpected response.");
  }

  return payload.data;
}

export const boardApi = {
  getBoard(boardId: string) {
    return request<BoardData>(`/api/boards/${boardId}`);
  },
  createColumn(input: ColumnCreateInput) {
    return request<BoardColumn>("/api/columns", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  deleteColumn(columnId: string) {
    return request<{ columnId: string }>(`/api/columns/${columnId}`, {
      method: "DELETE",
    });
  },
  createCard(input: CardCreateInput) {
    return request<BoardCard>("/api/cards", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
  updateCard(cardId: string, input: CardUpdateInput) {
    return request<BoardCard>(`/api/cards/${cardId}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
  deleteCard(cardId: string) {
    return request<{ cardId: string }>(`/api/cards/${cardId}`, {
      method: "DELETE",
    });
  },
  moveCard(input: CardMoveInput) {
    return request<BoardCard>("/api/cards/move", {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
};
