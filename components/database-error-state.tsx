interface DatabaseErrorStateProps {
  boardId: string;
  message: string;
}

function getHelpfulCopy(message: string): string {
  if (/password authentication failed/i.test(message)) {
    return "Your PostgreSQL server is reachable, but the username or password in DATABASE_URL does not match it.";
  }

  if (/DATABASE_URL/i.test(message)) {
    return "The app could not find a DATABASE_URL environment variable.";
  }

  if (/ENOTFOUND|getaddrinfo/i.test(message)) {
    return "The database host in DATABASE_URL could not be resolved from this environment.";
  }

  return "The board could not connect to PostgreSQL with the current environment settings.";
}

export function DatabaseErrorState({
  boardId,
  message,
}: DatabaseErrorStateProps) {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:px-8">
      <section className="w-full max-w-3xl rounded-[2rem] border border-white/50 bg-white/80 p-8 shadow-2xl shadow-slate-950/10 backdrop-blur dark:border-slate-800 dark:bg-slate-950/82">
        <p className="text-sm uppercase tracking-[0.28em] text-slate-400 dark:text-slate-500">
          Database setup needed
        </p>
        <h1 className="mt-3 text-3xl font-semibold text-slate-950 dark:text-slate-50">
          The board cannot reach PostgreSQL yet.
        </h1>
        <p className="mt-4 text-sm leading-7 text-slate-600 dark:text-slate-400">
          {getHelpfulCopy(message)}
        </p>

        <div className="mt-6 rounded-[1.5rem] border border-amber-200/80 bg-amber-50/80 p-4 text-sm text-amber-900 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-100">
          <p className="font-medium">Current board:</p>
          <p className="mt-1 font-mono">{boardId}</p>
        </div>

        <div className="mt-6 space-y-4">
          <div>
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Suggested checks
            </p>
            <ul className="mt-2 space-y-2 text-sm leading-7 text-slate-600 dark:text-slate-400">
              <li>Make sure the PostgreSQL container or service is running.</li>
              <li>Verify that `DATABASE_URL` matches the host, port, username, and password of that database.</li>
              <li>After the connection works, run `npm run db:push` to create the tables.</li>
            </ul>
          </div>

          <div className="rounded-[1.5rem] border border-slate-200/80 bg-slate-50/90 p-4 dark:border-slate-800 dark:bg-slate-900/80">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Error details
            </p>
            <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words text-xs leading-6 text-slate-600 dark:text-slate-400">
              {message}
            </pre>
          </div>
        </div>
      </section>
    </main>
  );
}
