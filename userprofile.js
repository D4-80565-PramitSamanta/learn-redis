const express = require("express");
const mongoose = require("mongoose");
const Redis = require("ioredis");

const app = express();
app.use(express.json());

const redis = new Redis({ host: "localhost", port: 6379 });

mongoose.connect("mongodb://localhost:27017/chai_aur_redis");

const userKey = (id) => `user:${id}`;

// POST /user - create user profile in Redis
app.post('/user', async (req, res) => {
  const { id, name, email, age } = req.body;
  await redis.hset(userKey(id), { name, email, age });
  res.json({ message: "User saved", key: userKey(id) });
});

// GET /user/:id - get user profile from Redis
app.get('/user/:id', async (req, res) => {
  const { id } = req.params;
  const user = await redis.hgetall(userKey(id));
  if (!user || Object.keys(user).length === 0) {
    return res.json({ message: "User not found" });
  }
  res.json({ key: userKey(id), user });
});

app.listen(3002, () => console.log("Userprofile server running on port 3002"));
