const express = require("express");
const Redis = require("ioredis");

const app = express();
app.use(express.json());

const publisher = new Redis({ host: "localhost", port: 6379 });

// POST /publish - publish a message to a channel
app.post('/publish', async (req, res) => {
  const { channel, message } = req.body;
  const receivers = await publisher.publish(channel, JSON.stringify(message));
  res.json({ channel, message, receivers });
});

app.listen(3004, () => console.log("Publisher running on port 3004"));
