import { NextResponse } from "next/server";
import { createColumn } from "@/services/column.service";
import { getErrorMessage } from "@/lib/utils";
import type { ColumnCreateInput } from "@/types/board.types";

export async function POST(request: Request) {
  try {
    const payload = (await request.json()) as ColumnCreateInput;
    const column = await createColumn(payload);

    return NextResponse.json({ data: column }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { message: getErrorMessage(error) },
      { status: 400 },
    );
  }
}
