import { NextResponse } from "next/server";
import { createCard } from "@/services/card.service";
import { getErrorMessage } from "@/lib/utils";
import type { CardCreateInput } from "@/types/board.types";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as CardCreateInput;
    const card = await createCard(payload);

    return NextResponse.json({ data: card }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: getErrorMessage(error) },
      { status: 400 },
    );
  }
}
