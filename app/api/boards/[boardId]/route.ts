import { NextResponse } from "next/server";
import { getBoardById } from "@/services/board.service";
import { getErrorMessage } from "@/lib/utils";

export async function GET(
  _request: Request,
  context: { params: Promise<{ boardId: string }> },
) {
  try {
    const { boardId } = await context.params;
    const board = await getBoardById(boardId);

    return NextResponse.json({ data: board });
  } catch (error) {
    return NextResponse.json(
      { message: getErrorMessage(error) },
      { status: 500 },
    );
  }
}
