import dotenv from "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";

// import redis from "./config/redis.js";
import pool from "./config/db.js";
import { NotFoundError } from "./error.js";
import errorMiddleware from "./middlewares/errorMiddleware.js";
import generalRouter from "./routes/index.js";

const app = express();
app.set("trust proxy", 1);
const prod = process.env.NODE_ENV === "production";

// packages
app.use(helmet());
app.use(
  cors({
    origin: prod ? process.env.CLIENT_URL : true,
    credentials: true,
  }),
);
app.use(cookieParser(process.env.COOKIE_SECRET));
app.use(express.json());

// routes
const base_url = "/v1";
app.get(`${base_url}/health`, async (req, res) => {
  const uptime = {
    days: Math.floor(process.uptime() / 86400),
    hrs: Math.floor((process.uptime() % 3600) / 60),
    mins: Math.floor((process.uptime() % 86400) / 3600),
    seconds: Math.floor(process.uptime() % 60),
  };

  let pg_response;
  let start;
  let end;
  let pg_response_time;
  try {
    start = performance.now();
    await pool.query("SELECT 1");
    end = performance.now();
    pg_response_time = (end - start).toFixed(2);

    pg_response = "healthy";
  } catch (error) {
    pg_response = "unhealthy";
  }
  start = performance.now();
  // later when I start using redis
  const redis_response = "healthy";
  // const redis_response =
  //   (await redis.ping()) === "PONG" ? "healthy" : "unhealthy";
  // end = performance.now();
  // const redis_response_time = (end - start).toFixed(2);
  return res.status(200).json({
    status:
      redis_response == pg_response && redis_response == "healthy"
        ? redis_response
        : "unhealthy",
    timestamp: new Date(Date.now()),
    uptime: `${uptime.days}d:${uptime.hrs}h:${uptime.mins}m:${uptime.seconds}s`,
    services: {
      api: {
        status: "healthy",
      },
      postgresql: {
        status: pg_response,
        responsTime: `${pg_response_time}ms`,
      },
      // redis: {
      //   status: redis_response,
      //   responsTime: `${redis_response_time}ms`,
      // },
    },
  });
});
app.use(`${base_url}/app`, generalRouter);

// not found and error handler
app.use((req, res, next) => next(NotFoundError("Route Not Found")));
app.use(errorMiddleware);

export default app;
