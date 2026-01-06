const fs = require("fs");
const readline = require("readline");
const path = require("path");
const { createClient } = require("redis");
const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");
require("dotenv").config();

const FILE_PATH = "\\\\wsl.localhost\\Ubuntu\\home\\ilyas\\traffic_result.txt";

/* =======================
   REDIS CLIENT
======================= */
const redis = createClient({
  username: process.env.REDIS_USERNAME,
  password: process.env.REDIS_PASSWORD,
  socket: {
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT),
  },
});

redis.on("error", (err) => console.error("Redis error:", err));

(async () => {
  await redis.connect();
  console.log("✅ Connected to Redis Cloud");

  const app = express();

  // ========= CORS =========
  app.use(
    cors({
      origin: "*", // allow all origins, you can restrict to your frontend later
    })
  );

  const server = app.listen(process.env.PORT, () =>
    console.log(`🚀 Backend running on http://localhost:${process.env.PORT}`)
  );

  // Initialize Socket.IO with CORS
  const io = new Server(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  // Socket.IO connection handling
  io.on("connection", (socket) => {
    console.log("✅ Client connected:", socket.id);

    socket.on("disconnect", () => {
      console.log("❌ Client disconnected:", socket.id);
    });
  });

  function broadcast(data) {
    io.emit("traffic-update", data);
  }

  function classify(cars) {
    if (cars < 12000) return "Faible";
    if (cars <= 13500) return "Moyenne";
    return "Élevée";
  }

  async function loadFileToRedis() {
    await redis.del("traffic");

    const rl = readline.createInterface({
      input: fs.createReadStream(FILE_PATH),
      crlfDelay: Infinity,
    });

    for await (const line of rl) {
      if (!line.trim()) continue;

      const [city, cars] = line.split(/\s+/);
      const data = {
        city,
        cars: Number(cars),
        status: classify(Number(cars)),
      };

      await redis.hSet("traffic", city, JSON.stringify(data));
    }

    const all = await redis.hGetAll("traffic");
    broadcast(all);
    console.log("📡 Data sent to frontend");
  }

  fs.watchFile(FILE_PATH, { interval: 1000 }, loadFileToRedis);

  app.get("/traffic", async (_, res) => {
    const data = await redis.hGetAll("traffic");
    res.json(data);
  });

  await loadFileToRedis();
})();
