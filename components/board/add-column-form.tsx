"use client";

import { useState, type FormEvent } from "react";

interface AddColumnFormProps {
  onCreateColumn: (name: string) => Promise<boolean>;
}

export function AddColumnForm({ onCreateColumn }: AddColumnFormProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [name, setName] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const didCreate = await onCreateColumn(name);

    if (didCreate) {
      setName("");
      setIsExpanded(false);
    }
  }

  if (!isExpanded) {
    return (
      <button
        type="button"
        onClick={() => setIsExpanded(true)}
        className="flex min-h-[14rem] w-[19rem] shrink-0 items-center justify-center rounded-3xl border border-dashed border-slate-300/80 bg-white/55 px-6 text-sm font-medium text-slate-600 transition hover:border-slate-400 hover:bg-white/75 hover:text-slate-950 dark:border-slate-700 dark:bg-slate-900/40 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:bg-slate-900/70"
      >
        Add another column
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex w-[19rem] shrink-0 flex-col gap-3 rounded-3xl border border-slate-200/80 bg-white/80 p-4 shadow-lg shadow-slate-950/5 backdrop-blur dark:border-slate-800 dark:bg-slate-950/75"
    >
      <input
        value={name}
        onChange={(event) => setName(event.target.value)}
        placeholder="Column name"
        className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-sky-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-50"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded-full bg-slate-950 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300"
        >
          Add column
        </button>
        <button
          type="button"
          onClick={() => {
            setName("");
            setIsExpanded(false);
          }}
          className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-950 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-500"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
