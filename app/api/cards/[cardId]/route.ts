import { NextResponse } from "next/server";
import { deleteCard, updateCard } from "@/services/card.service";
import { getErrorMessage } from "@/lib/utils";
import type { CardUpdateInput } from "@/types/board.types";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ cardId: string }> },
) {
  try {
    const payload = (await request.json()) as CardUpdateInput;
    const { cardId } = await context.params;
    const card = await updateCard(cardId, payload);

    return NextResponse.json({ data: card });
  } catch (error) {
    return NextResponse.json(
      { message: getErrorMessage(error) },
      { status: 400 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ cardId: string }> },
) {
  try {
    const { cardId } = await context.params;
    const result = await deleteCard(cardId);

    return NextResponse.json({ data: result });
  } catch (error) {
    return NextResponse.json(
      { message: getErrorMessage(error) },
      { status: 400 },
    );
  }
}
