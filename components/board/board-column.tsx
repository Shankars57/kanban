"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { getCardDragId, getColumnDropId } from "@/lib/dnd";
import { cn } from "@/lib/utils";
import type { BoardCard, BoardColumn } from "@/types/board.types";
import { KanbanCard } from "@/components/board/kanban-card";

interface BoardColumnProps {
  column: BoardColumn;
  onAddCard: (columnId: string) => void;
  onDeleteColumn: (columnId: string) => void;
  onOpenCard: (card: BoardCard) => void;
}

export function BoardColumnView({
  column,
  onAddCard,
  onDeleteColumn,
  onOpenCard,
}: BoardColumnProps) {
  const { isOver, setNodeRef } = useDroppable({
    id: getColumnDropId(column.id),
    data: {
      type: "column",
      columnId: column.id,
    },
  });

  return (
    <section className="flex w-[19rem] shrink-0 flex-col rounded-[2rem] border border-slate-200/80 bg-white/75 p-4 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/75">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500 dark:text-slate-400">
            {column.name}
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {column.cards.length} {column.cards.length === 1 ? "card" : "cards"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onDeleteColumn(column.id)}
          className="rounded-full border border-transparent px-3 py-1 text-xs font-medium text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/10 dark:hover:text-rose-200"
        >
          Delete
        </button>
      </div>

      <button
        type="button"
        onClick={() => onAddCard(column.id)}
        className="mb-4 rounded-2xl border border-dashed border-slate-300/80 px-4 py-3 text-left text-sm font-medium text-slate-500 transition hover:border-slate-400 hover:text-slate-950 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-slate-50"
      >
        Add a card
      </button>

      <div
        ref={setNodeRef}
        className={cn(
          "min-h-[12rem] space-y-3 rounded-[1.5rem] p-1 transition",
          isOver && "bg-sky-50/80 dark:bg-sky-500/10",
        )}
      >
        <SortableContext
          items={column.cards.map((card) => getCardDragId(card.id))}
          strategy={verticalListSortingStrategy}
        >
          {column.cards.length > 0 ? (
            column.cards.map((card) => (
              <KanbanCard key={card.id} card={card} onOpen={onOpenCard} />
            ))
          ) : (
            <div className="flex min-h-[12rem] items-center justify-center rounded-[1.5rem] border border-dashed border-slate-200/80 px-4 text-center text-sm text-slate-400 dark:border-slate-800 dark:text-slate-500">
              Drop a card here or create the first one.
            </div>
          )}
        </SortableContext>
      </div>
    </section>
  );
}
