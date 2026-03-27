# Pulse Board

A production-ready real-time collaborative Kanban board built with Next.js App Router, TypeScript, Tailwind CSS, Socket.IO, PostgreSQL, Drizzle ORM, and dnd-kit.

## Features

- Trello-style board with default Todo, In Progress, and Done columns
- Add, edit, delete, and drag cards between columns
- Add and delete columns
- Responsive layout with dark mode support
- Realtime board rooms powered by Socket.IO
- Optimistic UI updates with rollback on failure
- Fractional card ordering for stable drag-and-drop persistence
- Loading skeletons, inline error handling, and toast notifications

## Tech Stack

- Next.js 16 with the App Router
- TypeScript
- Tailwind CSS v4
- Socket.IO
- PostgreSQL via Drizzle ORM
- dnd-kit

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start PostgreSQL locally:

```bash
docker compose up -d postgres
```

3. Apply the schema:

```bash
npm run db:push
```

4. Run the app:

```bash
npm run dev
```

Open `http://localhost:3000` and share the board URL with another browser to see live sync in action.

## Docker

Run the full production stack with Docker:

```bash
docker compose up --build
```

This starts PostgreSQL, applies the Drizzle schema, and serves the app at `http://localhost:3000`.

## Realtime Events

- `join_board`
- `card:create`
- `card:update`
- `card:delete`
- `card:move`
- `column:create`
- `column:delete`

Updates are broadcast only to the matching board room, and the client filters out the current actor so optimistic changes are not replayed back to the same user.

## Database Schema

- `boards`: `id`, `name`, `createdAt`
- `columns`: `id`, `name`, `boardId`, `createdAt`
- `cards`: `id`, `title`, `description`, `position`, `columnId`, `createdAt`, `updatedAt`

## Scripts

- `npm run dev`: Start the custom Next.js + Socket.IO server in development
- `npm run build`: Build the Next.js app and compile `server.ts` for production
- `npm run start`: Start the compiled production server
- `npm run lint`: Run ESLint
- `npm run typecheck`: Run TypeScript without emitting files
- `npm run db:push`: Push the Drizzle schema to PostgreSQL
- `npm run db:studio`: Open Drizzle Studio
