import { NextResponse } from "next/server";
import { deleteColumn } from "@/services/column.service";
import { getErrorMessage } from "@/lib/utils";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ columnId: string }> },
) {
  try {
    const { columnId } = await context.params;
    const result = await deleteColumn(columnId);

    return NextResponse.json({ data: result });
  } catch (error) {
    return NextResponse.json(
      { message: getErrorMessage(error) },
      { status: 400 },
    );
  }
}
