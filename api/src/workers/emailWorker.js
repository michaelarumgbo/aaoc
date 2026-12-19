import { Worker } from "bullmq";
import { sendBookingMail } from "../services/sendMail.js";
import { bullConnection } from "../config/redis-bullmq.js";
import { sendOnce } from "../utils/sendOnce.js";

const bookingWorker = new Worker(
  "booking-email",
  async (job) => {
    if (job.name !== "booking-email") return;
    const { bookingId, ...emailData } = job.data;
    await sendOnce("booking_confirmation", String(bookingId), () =>
      sendBookingMail(emailData),
    );
  },
  { connection: bullConnection, concurrency: 5 },
);

bookingWorker.on("completed", (job) => console.log(`Job ${job.id} completed`));
bookingWorker.on("failed", (job, err) =>
  console.error(
    `Job ${job?.id} failed (attempt ${job?.attemptsMade}):`,
    err.message,
  ),
);
bookingWorker.on("error", (err) => console.error("Worker error:", err));

const shutdown = async () => {
  console.log("Shutting down worker...");
  await bookingWorker.close(); // waits for the current job to finish
  process.exit(0);
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);

console.log("Booking Email worker started");
