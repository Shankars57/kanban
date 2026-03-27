// server.ts
import { createServer } from "node:http";
import next from "next";
import { Server } from "socket.io";
import type {
  BoardSocketClientToServerEvents,
  BoardSocketServerToClientEvents,
} from "./types/board.types";

const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME ?? "0.0.0.0";
const port = Number.parseInt(process.env.PORT ?? "3000", 10);
const allowedOrigin = process.env.NEXT_PUBLIC_APP_URL;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

async function bootstrap() {
  await app.prepare();

  const httpServer = createServer((req, res) => {
    void handle(req, res);
  });

  const io = new Server<BoardSocketClientToServerEvents, BoardSocketServerToClientEvents>(
    httpServer,
    {
      cors: allowedOrigin
        ? {
            origin: allowedOrigin,
            credentials: true,
          }
        : undefined,
    },
  );

  io.on("connection", (socket) => {
    socket.on("join_board", ({ boardId }) => {
      socket.join(boardId);
    });

    socket.on("card:create", (payload) => {
      socket.to(payload.boardId).emit("card:create", payload);
    });

    socket.on("card:update", (payload) => {
      socket.to(payload.boardId).emit("card:update", payload);
    });

    socket.on("card:delete", (payload) => {
      socket.to(payload.boardId).emit("card:delete", payload);
    });

    socket.on("card:move", (payload) => {
      socket.to(payload.boardId).emit("card:move", payload);
    });

    socket.on("column:create", (payload) => {
      socket.to(payload.boardId).emit("column:create", payload);
    });

    socket.on("column:delete", (payload) => {
      socket.to(payload.boardId).emit("column:delete", payload);
    });
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });

  const shutdown = (signal: string) => {
    console.log(`> Shutting down after ${signal}`);
    io.close();
    httpServer.close(() => process.exit(0));
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

void bootstrap().catch((error) => {
  console.error("> Failed to start server", error);
  process.exit(1);
});
