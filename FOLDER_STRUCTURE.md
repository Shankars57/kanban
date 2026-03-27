kanban-app/
|
|-- app/
|   |-- api/
|   |   |-- boards/[boardId]/route.ts
|   |   |-- cards/route.ts
|   |   |-- cards/[cardId]/route.ts
|   |   |-- cards/move/route.ts
|   |   |-- columns/route.ts
|   |   `-- columns/[columnId]/route.ts
|   |-- board/
|   |   |-- [id]/page.tsx
|   |   |-- [id]/loading.tsx
|   |   |-- [id]/error.tsx
|   |   `-- page.tsx
|   |-- globals.css
|   |-- layout.tsx
|   `-- page.tsx
|
|-- components/
|   |-- board/
|   |   |-- add-column-form.tsx
|   |   |-- board-column.tsx
|   |   |-- board-skeleton.tsx
|   |   |-- board-view.tsx
|   |   |-- card-dialog.tsx
|   |   `-- kanban-card.tsx
|   |-- theme-toggle.tsx
|   `-- toast-provider.tsx
|
|-- hooks/
|   |-- use-board.ts
|   |-- use-socket.ts
|   |-- use-theme.ts
|   `-- use-toast.ts
|
|-- services/
|   |-- board.service.ts
|   |-- card.service.ts
|   `-- column.service.ts
|
|-- db/
|   |-- index.ts
|   |-- schema.ts
|   `-- migrations/0000_initial.sql
|
|-- lib/
|   |-- api.ts
|   |-- board-state.ts
|   |-- constants.ts
|   |-- dnd.ts
|   |-- fractional-indexing.ts
|   |-- serializers.ts
|   |-- socket.ts
|   `-- utils.ts
|
|-- types/
|   `-- board.types.ts
|
|-- server.ts
|-- drizzle.config.ts
|-- docker-compose.yml
|-- tsconfig.server.json
`-- README.md
