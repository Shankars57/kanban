export interface BoardCard {
  id: string;
  title: string;
  description: string;
  position: string;
  columnId: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface BoardColumn {
  id: string;
  name: string;
  boardId: string;
  createdAt?: string;
  cards: BoardCard[];
}

export interface BoardData {
  id: string;
  name: string;
  createdAt: string;
  columns: BoardColumn[];
}

export interface ApiResponse<T> {
  data: T;
}

export interface ApiError {
  message: string;
}

export interface JoinBoardPayload {
  boardId: string;
  actorId: string;
}

export interface ColumnCreateInput {
  boardId: string;
  name: string;
}

export interface ColumnCreateRealtimePayload {
  boardId: string;
  actorId: string;
  column: BoardColumn;
}

export interface ColumnDeleteRealtimePayload {
  boardId: string;
  actorId: string;
  columnId: string;
}

export interface CardCreateInput {
  boardId: string;
  columnId: string;
  title: string;
  description: string;
  position?: string;
}

export interface CardCreateRealtimePayload {
  boardId: string;
  actorId: string;
  card: BoardCard;
}

export interface CardUpdateInput {
  title: string;
  description: string;
}

export interface CardUpdateRealtimePayload {
  boardId: string;
  actorId: string;
  card: BoardCard;
}

export interface CardDeleteRealtimePayload {
  boardId: string;
  actorId: string;
  cardId: string;
  columnId: string;
}

export interface CardMoveInput {
  boardId: string;
  cardId: string;
  sourceColumnId: string;
  destinationColumnId: string;
  position: string;
}

export interface CardMoveRealtimePayload extends CardMoveInput {
  actorId: string;
  card: BoardCard;
}

export interface BoardSocketServerToClientEvents {
  "card:create": (payload: CardCreateRealtimePayload) => void;
  "card:update": (payload: CardUpdateRealtimePayload) => void;
  "card:delete": (payload: CardDeleteRealtimePayload) => void;
  "card:move": (payload: CardMoveRealtimePayload) => void;
  "column:create": (payload: ColumnCreateRealtimePayload) => void;
  "column:delete": (payload: ColumnDeleteRealtimePayload) => void;
}

export interface BoardSocketClientToServerEvents
  extends BoardSocketServerToClientEvents {
  join_board: (payload: JoinBoardPayload) => void;
}
