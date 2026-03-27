import Link from "next/link";
import { DEFAULT_BOARD_ID } from "@/lib/constants";

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12 sm:px-6 lg:px-10">
      <section className="grid w-full max-w-6xl gap-8 rounded-[2.5rem] border border-white/50 bg-white/72 p-8 shadow-2xl shadow-slate-950/10 backdrop-blur lg:grid-cols-[1.2fr_0.8fr] lg:p-12 dark:border-slate-800 dark:bg-slate-950/78">
        <div className="space-y-6">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-400 dark:text-slate-500">
            Real-time team planning
          </p>
          <div className="space-y-4">
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-slate-950 sm:text-5xl lg:text-6xl dark:text-slate-50">
              Run a live collaborative Kanban board that feels fast and calm.
            </h1>
            <p className="max-w-2xl text-base leading-8 text-slate-600 dark:text-slate-400">
              Pulse Board gives your team shared columns, draggable cards, optimistic updates, and instant Socket.IO sync without losing the clean Trello-style workflow.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/board/${DEFAULT_BOARD_ID}`}
              className="rounded-full bg-slate-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300"
            >
              Open shared board
            </Link>
            <a
              href="#features"
              className="rounded-full border border-slate-200/80 px-5 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-950 dark:border-slate-700 dark:text-slate-200 dark:hover:border-slate-500"
            >
              See features
            </a>
          </div>
        </div>

        <div id="features" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          {[
            ["Realtime rooms", "Board-specific Socket.IO rooms keep teammates in sync without echoing the author's own updates."],
            ["Fractional ordering", "Cards keep stable positions with hierarchical fractional indexes, so drag-and-drop stays predictable."],
            ["Optimistic workflow", "Every create, move, and delete updates instantly in the UI and rolls back cleanly if the API fails."],
          ].map(([title, description]) => (
            <article
              key={title}
              className="rounded-[1.75rem] border border-slate-200/80 bg-white/80 p-5 shadow-lg shadow-slate-950/5 dark:border-slate-800 dark:bg-slate-900/70"
            >
              <h2 className="text-lg font-semibold text-slate-950 dark:text-slate-50">{title}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">{description}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
