const { Worker } = require("bullmq");

const notificationWorker = new Worker(
  "notificationQueue",
  async (job) => {
    console.log("Processing notification:", job.data);

    return {
      success: true,
      message: "Notification processed successfully",
    };
  },
  {
    connection: {
      host: process.env.REDIS_HOST || "127.0.0.1",
      port: 6379,
      maxRetriesPerRequest: null,
    },
  }
);

notificationWorker.on("completed", (job) => {
  console.log(`Job ${job.id} completed`);
});

notificationWorker.on("failed", (job, error) => {
  console.error(`Job ${job.id} failed:`, error.message);
});

console.log("WorkSphere notification worker is running");