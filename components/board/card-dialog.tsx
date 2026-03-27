"use client";

import { useState, type FormEvent } from "react";
import type { BoardCard, BoardColumn, CardUpdateInput } from "@/types/board.types";

export type CardDialogState =
  | {
      mode: "create";
      columnId: string;
      card?: undefined;
    }
  | {
      mode: "edit";
      columnId: string;
      card: BoardCard;
    };

interface CardDialogProps {
  columns: Pick<BoardColumn, "id" | "name">[];
  state: CardDialogState;
  onClose: () => void;
  onCreate: (values: { columnId: string; title: string; description: string }) => Promise<boolean>;
  onUpdate: (cardId: string, values: CardUpdateInput) => Promise<boolean>;
  onDelete: (cardId: string) => Promise<boolean>;
}

export function CardDialog({
  columns,
  state,
  onClose,
  onCreate,
  onUpdate,
  onDelete,
}: CardDialogProps) {
  const [title, setTitle] = useState(state.mode === "edit" ? state.card.title : "");
  const [description, setDescription] = useState(
    state.mode === "edit" ? state.card.description : "",
  );
  const [columnId, setColumnId] = useState(state.columnId);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const didPersist =
      state.mode === "create"
        ? await onCreate({
            columnId,
            title,
            description,
          })
        : await onUpdate(state.card.id, {
            title,
            description,
          });

    if (didPersist) {
      onClose();
    }
  }

  async function handleDelete(): Promise<void> {
    if (state.mode !== "edit") {
      return;
    }

    const shouldDelete = window.confirm(`Delete \"${state.card.title}\"?`);

    if (!shouldDelete) {
      return;
    }

    const didDelete = await onDelete(state.card.id);

    if (didDelete) {
      onClose();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 px-4 backdrop-blur-sm">
      <div className="w-full max-w-xl rounded-[2rem] border border-slate-200/80 bg-white p-6 shadow-2xl shadow-slate-950/15 dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-400 dark:text-slate-500">
              {state.mode === "create" ? "New card" : "Edit card"}
            </p>
            <h3 className="mt-2 text-2xl font-semibold text-slate-950 dark:text-slate-50">
              {state.mode === "create" ? "Capture the next task" : "Refine the work item"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-slate-200 px-3 py-1 text-sm font-medium text-slate-500 transition hover:border-slate-300 hover:text-slate-950 dark:border-slate-700 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-slate-50"
          >
            Close
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {state.mode === "create" ? (
            <label className="block space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
              Column
              <select
                value={columnId}
                onChange={(event) => setColumnId(event.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50"
              >
                {columns.map((column) => (
                  <option key={column.id} value={column.id}>
                    {column.name}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          <label className="block space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            Title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Design checkout experience"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50"
            />
          </label>

          <label className="block space-y-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add notes, acceptance criteria, or blockers."
              rows={6}
              className="w-full resize-none rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {state.mode === "edit" ? (
              <button
                type="button"
                onClick={() => {
                  void handleDelete();
                }}
                className="rounded-full border border-rose-200 px-4 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50 dark:border-rose-500/30 dark:text-rose-200 dark:hover:bg-rose-500/10"
              >
                Delete card
              </button>
            ) : (
              <div />
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-950 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-slate-950 px-5 py-2 text-sm font-medium text-white transition hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300"
              >
                {state.mode === "create" ? "Create card" : "Save changes"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
