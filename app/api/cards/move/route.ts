import { NextResponse } from "next/server";
import { moveCard } from "@/services/card.service";
import { getErrorMessage } from "@/lib/utils";
import type { CardMoveInput } from "@/types/board.types";

export async function PATCH(request: Request) {
  try {
    const payload = (await request.json()) as CardMoveInput;
    const card = await moveCard(payload);

    return NextResponse.json({ data: card });
  } catch (error) {
    return NextResponse.json(
      { message: getErrorMessage(error) },
      { status: 400 },
    );
  }
}
