import dotenv from "dotenv";
import { Server } from "socket.io";

import app from "./app.js";
import pool from "./config/db.js";
import { socketHandlers } from "./sockets/socket.js";
// import redis from "./config/redis.js";

dotenv.config();

const port = process.env.PORT || 4000;

const startServer = async () => {
  try {
    await pool.query("SELECT 1");
    // if ((await redis.ping()) !== "PONG") {
    //   throw new Error("Redis is not online");
    // }
    return app.listen(port, () => {
      console.log(`Server is running on PORT: ${port}`);
    });
  } catch (error) {
    console.log("Error Starting Server:", error.message);
  }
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
