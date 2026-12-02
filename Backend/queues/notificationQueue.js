const { Queue } = require("bullmq");

const notificationQueue = new Queue("notificationQueue", {
  connection: {
    host: process.env.REDIS_HOST || "127.0.0.1",
    port: 6379,
    maxRetriesPerRequest: null,
  },
});

module.exports = notificationQueue;