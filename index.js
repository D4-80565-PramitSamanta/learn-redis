const express = require("express");
const mongoose = require("mongoose");
const Redis = require("ioredis");

const app = express();
const redis = new Redis({ host: "localhost", port: 6379 });

app.use(express.json());

const DEFAULT_KEY = "mykey";

// GET - get value
app.get('/redis', async (req, res) => {
  const value = await redis.get(DEFAULT_KEY);
  res.json({ key: DEFAULT_KEY, value });
});

// POST - set value
app.post('/redis', async (req, res) => {
  const { value } = req.body;
  await redis.set(DEFAULT_KEY, value);
  res.json({ key: DEFAULT_KEY, value });
});

// GET /redis/exists - check if key exists
app.get('/redis/exists', async (req, res) => {
  const exists = await redis.exists(DEFAULT_KEY);
  res.json({ key: DEFAULT_KEY, exists: exists });
});

// DELETE - delete key
app.delete('/redis', async (req, res) => {
  await redis.del(DEFAULT_KEY);
  res.json({ key: DEFAULT_KEY, deleted: true });
});

app.listen(3000, () => console.log("Server running on port 3000"));
