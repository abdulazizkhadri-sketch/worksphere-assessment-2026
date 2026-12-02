const express = require("express");
const crypto = require("crypto");
const router = express.Router();
const notificationQueue = require("../queues/notificationQueue");

router.post("/", async (req, res) => {
  try {
    const webhookSecret = process.env.WEBHOOK_SECRET;
    const receivedSecret = req.headers["x-webhook-secret"];

    if (!webhookSecret || !receivedSecret) {
      return res.status(401).json({
        message: "Webhook authentication required",
      });
    }

    const expected = Buffer.from(webhookSecret);
    const received = Buffer.from(receivedSecret);

    if (
      expected.length !== received.length ||
      !crypto.timingSafeEqual(expected, received)
    ) {
      return res.status(401).json({
        message: "Invalid webhook secret",
      });
    }

    const event = req.body;

    if (!event || typeof event !== "object" || Array.isArray(event)) {
      return res.status(400).json({
        message: "Invalid webhook payload",
      });
    }

    await notificationQueue.add("external-webhook-event", {
      event,
      receivedAt: new Date().toISOString(),
    });

    res.status(202).json({
      message: "Webhook received and queued successfully",
    });
  } catch (error) {
    console.error("Webhook error:", error);

    res.status(500).json({
      message: "Failed to process webhook",
    });
  }
});

module.exports = router;