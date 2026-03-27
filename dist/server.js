"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// server.ts
const node_http_1 = require("node:http");
const next_1 = __importDefault(require("next"));
const socket_io_1 = require("socket.io");
const dev = process.env.NODE_ENV !== "production";
const hostname = process.env.HOSTNAME ?? "0.0.0.0";
const port = Number.parseInt(process.env.PORT ?? "3000", 10);
const allowedOrigin = process.env.NEXT_PUBLIC_APP_URL;
const app = (0, next_1.default)({ dev, hostname, port });
const handle = app.getRequestHandler();
async function bootstrap() {
    await app.prepare();
    const httpServer = (0, node_http_1.createServer)((req, res) => {
        void handle(req, res);
    });
    const io = new socket_io_1.Server(httpServer, {
        cors: allowedOrigin
            ? {
                origin: allowedOrigin,
                credentials: true,
            }
            : undefined,
    });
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
    const shutdown = (signal) => {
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
