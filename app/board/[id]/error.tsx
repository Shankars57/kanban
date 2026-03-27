"use client";

export default function BoardError({
  error,
  reset,
}: {
  error: Error;
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="max-w-lg rounded-[2rem] border border-white/50 bg-white/75 p-8 text-center shadow-2xl shadow-slate-950/10 backdrop-blur dark:border-slate-800 dark:bg-slate-950/78">
        <p className="text-sm uppercase tracking-[0.28em] text-slate-400 dark:text-slate-500">
          Board unavailable
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-slate-50">
          We could not load this board.
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-400">
          {error.message || "Double-check your database connection and try again."}
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-6 rounded-full bg-slate-950 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-800 dark:bg-sky-400 dark:text-slate-950 dark:hover:bg-sky-300"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
