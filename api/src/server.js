import dotenv from "dotenv";
import { Server } from "socket.io";

import app from "./app.js";
import pool from "./config/db.js";
import { socketHandlers } from "./sockets/socket.js";
import { clearStaleOffers } from "./sockets/dispatcher.js";
import redis from "./config/redis.js";

dotenv.config();

const port = process.env.PORT || 4000;

const startServer = async () => {
  pool
    .query("SELECT 1")
    .then(() => {
      console.log("Database pool active");
    })
    .catch((error) => {
      console.log("Error with db:", error);
    });
  if ((await redis.ping()) !== "PONG") {
    throw new Error("Redis is not online");
  }
  return app.listen(port, () => {
    console.log(`Server is running on PORT: ${port}`);
  });
};

const expressServer = await startServer();

const io = new Server(expressServer, {
  cors: {
    origin:
      process.env.NODE_ENV === "production" ? process.env.CLIENT_URL : true,
    credentials: true,
  },
});

app.set("io", io);
socketHandlers(io);
await clearStaleOffers().catch((e) => console.log("Clear stale offers", e));

// graceful shutdown
let isShuttingDown = false;

const shutdown = async (signal) => {
  if (isShuttingDown) return;

  isShuttingDown = true;

  console.log(`${signal} signal recieved. Shutting down gracefully`);

  const forceShutdown = setTimeout(() => {
    console.error("Shutdown timeout, Forcing Closure....");

    expressServer.closeAllConnections();
  }, 10000);

  forceShutdown.unref();

  expressServer.close(async (error) => {
    clearTimeout(forceShutdown);
    try {
      if (error) throw error;

      console.log("Express server closed");
      await pool.end;
      await redis.quit();

      console.log("All connections closed successfully");

      process.exit(0);
    } catch (error) {
      console.log("Error durring shutdown:", error);
      process.exit(1);
    }
  });

  expressServer.closeAllConnections();
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
