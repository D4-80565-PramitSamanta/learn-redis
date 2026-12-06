const Redis = require("ioredis");

const redis = new Redis({ host: "localhost", port: 6379 });

// subscribe to channels
redis.subscribe("notifications", "orders", (err, count) => {
  if (err) console.error("Subscribe error:", err);
  console.log(`Subscribed to ${count} channel(s)`);
});

// fires every time a message arrives
redis.on("message", (channel, message) => {
  console.log(`[${channel}] →`, JSON.parse(message));
});
