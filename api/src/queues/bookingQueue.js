import { Queue } from "bullmq";
import { bullConnection } from "../config/redis-bullmq.js";

export const bookingQueue = new Queue("booking-email", {
  connection: bullConnection,
  defaultJobOptions: {
    attempts: 4,
    backoff: { type: "exponential", delay: 1000 },
    removeOnComplete: { age: 3600 },
    removeOnFail: { age: 24 * 3600 },
  },
});
