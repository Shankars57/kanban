"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { getCardDragId } from "@/lib/dnd";
import { cn } from "@/lib/utils";
import type { BoardCard } from "@/types/board.types";

interface KanbanCardProps {
  card: BoardCard;
  onOpen: (card: BoardCard) => void;
}

export function KanbanCard({ card, onOpen }: KanbanCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: getCardDragId(card.id),
    data: {
      type: "card",
      cardId: card.id,
      columnId: card.columnId,
    },
  });

  return (
    <article
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
      }}
      className={cn(
        "group rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm shadow-slate-950/5 transition dark:border-slate-800 dark:bg-slate-950/90",
        isDragging && "opacity-70 shadow-xl",
      )}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <button
          type="button"
          onClick={() => onOpen(card)}
          className="flex-1 text-left"
        >
          <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">
            {card.title}
          </p>
          {card.description ? (
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600 dark:text-slate-400">
              {card.description}
            </p>
          ) : (
            <p className="mt-2 text-sm text-slate-400 dark:text-slate-500">
              Add details, notes, or blockers.
            </p>
          )}
        </button>
        <button
          type="button"
          {...attributes}
          {...listeners}
          className="rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-500 transition hover:border-slate-300 hover:text-slate-900 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-slate-50"
          aria-label={`Drag ${card.title}`}
        >
          Drag
        </button>
      </div>
    </article>
  );
}
