import { BoardView } from "@/components/board/board-view";
import { DatabaseErrorState } from "@/components/database-error-state";
import { getErrorMessage } from "@/lib/utils";
import { getBoardById } from "@/services/board.service";
import type { BoardData } from "@/types/board.types";

export const dynamic = "force-dynamic";

async function loadBoard(boardId: string): Promise<
  | { status: "ready"; board: BoardData }
  | { status: "error"; message: string }
> {
  try {
    return {
      status: "ready",
      board: await getBoardById(boardId),
    };
  } catch (error) {
    return {
      status: "error",
      message: getErrorMessage(error),
    };
  }
}

export default async function BoardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await loadBoard(id);

  if (result.status === "error") {
    return <DatabaseErrorState boardId={id} message={result.message} />;
  }

  return <BoardView initialBoard={result.board} />;
}
