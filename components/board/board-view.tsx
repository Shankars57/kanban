"use client";

import {
  closestCorners,
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { useState } from "react";
import { AddColumnForm } from "@/components/board/add-column-form";
import { BoardColumnView } from "@/components/board/board-column";
import { CardDialog, type CardDialogState } from "@/components/board/card-dialog";
import { ThemeToggle } from "@/components/theme-toggle";
import { useBoard } from "@/hooks/use-board";
import { useToast } from "@/hooks/use-toast";
import type { BoardCard, BoardData } from "@/types/board.types";

interface BoardViewProps {
  initialBoard: BoardData;
}

export function BoardView({ initialBoard }: BoardViewProps) {
  const { board, isConnected, createColumn, deleteColumn, createCard, updateCard, deleteCard, moveCard } =
    useBoard(initialBoard);
  const { toast } = useToast();
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [dialogState, setDialogState] = useState<CardDialogState | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
  );
  const activeCard = board.columns
    .flatMap((column) => column.cards)
    .find((card) => card.id === activeCardId);
  const totalCards = board.columns.reduce((count, column) => count + column.cards.length, 0);

  async function handleCopyBoardLink(): Promise<void> {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast("Board link copied to your clipboard.", "success");
    } catch {
      toast("Copying the board link failed in this browser.", "error");
    }
  }

  function handleDragStart(event: DragStartEvent): void {
    const activeData = event.active.data.current;

    if (activeData?.type === "card") {
      setActiveCardId(activeData.cardId as string);
    }
  }

  async function handleDragEnd(event: DragEndEvent): Promise<void> {
    setActiveCardId(null);

    const activeData = event.active.data.current;
    const overData = event.over?.data.current;

    if (!event.over || activeData?.type !== "card") {
      return;
    }

    let destinationColumnId: string | null = null;
    let destinationIndex = 0;

    if (overData?.type === "card") {
      destinationColumnId = overData.columnId as string;

      if (destinationColumnId === activeData.columnId && overData.cardId === activeData.cardId) {
        return;
      }

      const targetCards =
        board.columns.find((column) => column.id === destinationColumnId)?.cards ?? [];
      destinationIndex = targetCards.findIndex((card) => card.id === overData.cardId);

      if (destinationIndex === -1) {
        destinationIndex = targetCards.length;
      }
    } else if (overData?.type === "column") {
      destinationColumnId = overData.columnId as string;
      destinationIndex =
        board.columns.find((column) => column.id === destinationColumnId)?.cards.length ?? 0;
    }

    if (!destinationColumnId) {
      return;
    }

    await moveCard({
      cardId: activeData.cardId as string,
      destinationColumnId,
      destinationIndex,
    });
  }

  function handleDragCancel(): void {
    setActiveCardId(null);
  }

  async function handleDeleteColumn(columnId: string): Promise<void> {
    const column = board.columns.find((item) => item.id === columnId);

    if (!column) {
      return;
    }

    const shouldDelete = window.confirm(
      `Delete the ${column.name} column and its ${column.cards.length} cards?`,
    );

    if (!shouldDelete) {
      return;
    }

    await deleteColumn(columnId);
  }

  return (
    <div className="flex min-h-screen flex-col gap-8 px-4 py-6 sm:px-6 lg:px-10">
      <header className="rounded-[2rem] border border-white/50 bg-white/70 p-6 shadow-xl shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/75">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
              <span
                className={`rounded-full px-3 py-1 font-medium ${
                  isConnected
                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200"
                    : "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-200"
                }`}
              >
                {isConnected ? "Live sync on" : "Reconnecting"}
              </span>
              <span>{board.columns.length} columns</span>
              <span>{totalCards} active cards</span>
            </div>
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-slate-400 dark:text-slate-500">
                Shared Kanban board
              </p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl dark:text-slate-50">
                {board.name}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400">
                Coordinate work in real time, drag tasks between stages, and share this board URL with your team.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                void handleCopyBoardLink();
              }}
              className="rounded-full border border-slate-200/80 bg-white/80 px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-200 dark:hover:border-slate-500"
            >
              Copy share link
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={(event) => {
          void handleDragEnd(event);
        }}
        onDragCancel={handleDragCancel}
      >
        <div className="overflow-x-auto pb-4">
          <div className="flex min-w-max gap-4">
            {board.columns.map((column) => (
              <BoardColumnView
                key={column.id}
                column={column}
                onAddCard={(columnId) => setDialogState({ mode: "create", columnId })}
                onDeleteColumn={(columnId) => {
                  void handleDeleteColumn(columnId);
                }}
                onOpenCard={(card: BoardCard) =>
                  setDialogState({
                    mode: "edit",
                    columnId: card.columnId,
                    card,
                  })
                }
              />
            ))}
            <AddColumnForm onCreateColumn={createColumn} />
          </div>
        </div>

        <DragOverlay>
          {activeCard ? (
            <div className="w-[17rem] rounded-3xl border border-slate-200 bg-white p-4 shadow-2xl shadow-slate-950/15 dark:border-slate-700 dark:bg-slate-950">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-50">{activeCard.title}</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-500 dark:text-slate-400">
                {activeCard.description || "Move this card to another stage."}
              </p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {dialogState ? (
        <CardDialog
          key={dialogState.mode === "edit" ? dialogState.card.id : dialogState.columnId}
          columns={board.columns}
          state={dialogState}
          onClose={() => setDialogState(null)}
          onCreate={createCard}
          onUpdate={updateCard}
          onDelete={deleteCard}
        />
      ) : null}
    </div>
  );
}
