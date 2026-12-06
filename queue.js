const express = require("express");
const Redis = require("ioredis");

const app = express();
app.use(express.json());

const redis = new Redis({ host: "localhost", port: 6379 });

const QUEUE_KEY = "emailQueue";

// POST /queue - add job to queue (lpush = push to left/front)
app.post('/queue', async (req, res) => {
  const { email, subject } = req.body;
  const job = JSON.stringify({ email, subject, createdAt: Date.now() });
  await redis.lpush(QUEUE_KEY, job);
  const length = await redis.llen(QUEUE_KEY);
  res.json({ message: "Job added to queue", queueLength: length });
});

// POST /queue/process - process next job (rpop = pop from right/end)
app.post('/queue/process', async (req, res) => {
  const job = await redis.rpop(QUEUE_KEY);
  if (!job) {
    return res.json({ message: "Queue is empty" });
  }
  res.json({ message: "Processing job", job: JSON.parse(job) });
});

// GET /queue - see all jobs without removing
app.get('/queue', async (req, res) => {
  const jobs = await redis.lrange(QUEUE_KEY, 0, -1);
  res.json({ queueLength: jobs.length, jobs: jobs.map(j => JSON.parse(j)) });
});

// GET /queue/length - how many jobs in queue
app.get('/queue/length', async (req, res) => {
  const length = await redis.llen(QUEUE_KEY);
  res.json({ queueLength: length });
});

app.listen(3003, () => console.log("Queue server running on port 3003"));
