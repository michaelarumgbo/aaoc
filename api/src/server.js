import dotenv from "dotenv";
import { Server } from "socket.io";

import app from "./app.js";
import pool from "./config/db.js";
import { socketHandlers } from "./sockets/socket.js";
import { clearStaleOffers } from "./sockets/dispatcher.js";
// import redis from "./config/redis.js";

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
  // if ((await redis.ping()) !== "PONG") {
  //   throw new Error("Redis is not online");
  // }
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
