import Redis from "ioredis";

export const bullConnection = new Redis(process.env.REDIS_URL, {
  maxRetriesPerRequest: null,
  retryStrategy(times) {
    const jitter = Math.floor(Math.random() * 200);
    return Math.min(times * 100, 5000) + jitter;
  },
});

bullConnection.on("error", (error) => {
  console.error("BULLMQ Redis connection error:", error);
});
