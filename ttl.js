const express = require("express");
const Redis = require("ioredis");

const app = express();
app.use(express.json());

const redis = new Redis({ host: "localhost", port: 6379 });

const otpKey = (phone) => `otp:${phone}`;

// POST /otp/send - generate and store OTP for phone
app.post('/otp/send', async (req, res) => {
  const { phone } = req.body;
  const otp = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit
  await redis.set(otpKey(phone), otp, 'EX', 300); // expires in 5 minutes
  res.json({ phone, otp, expiresInSeconds: 300 });
});

// POST /otp/verify - verify OTP for phone
app.post('/otp/verify', async (req, res) => {
  const { phone, otp } = req.body;
  const storedOtp = await redis.get(otpKey(phone));

  if (!storedOtp) {
    return res.json({ success: false, message: "OTP expired or not found" });
  }

  if (storedOtp !== otp) {
    return res.json({ success: false, message: "Invalid OTP" });
  }

  await redis.del(otpKey(phone)); // delete after successful verify
  res.json({ success: true, message: "OTP verified" });
});

// GET /otp/ttl/:phone - check remaining time for OTP
app.get('/otp/ttl/:phone', async (req, res) => {
  const { phone } = req.params;
  const ttl = await redis.ttl(otpKey(phone));
  res.json({ phone, key: otpKey(phone), ttlSeconds: ttl });
});

app.listen(3001, () => console.log("OTP server running on port 3001"));
