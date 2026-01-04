const fs = require("fs");
const readline = require("readline");
const { createClient } = require("redis");
const WebSocket = require("ws");
const express = require("express");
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
    port: process.env.REDIS_PORT
  }
});

redis.on("error", (err) => console.error("Redis error:", err));

/* =======================
   MAIN ASYNC APP
======================= */
(async () => {
  await redis.connect();
  console.log("✅ Connected to Redis Cloud");

  // Express
  const app = express();
  const server = app.listen(process.env.PORT, () =>
    console.log("🚀 Backend running on http://localhost:3000")
  );

  // WebSocket
  const wss = new WebSocket.Server({ server });

  function broadcast(data) {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  }

  // 🧠 Traffic classification
  function classify(cars) {
    if (cars < 12000) return "Faible";
    if (cars <= 13500) return "Moyenne";
    return "Élevée";
  }

  // 📥 Load file → Redis
  async function loadFileToRedis() {
    console.log("🔄 Updating Redis from file...");

    await redis.del("traffic");

    const rl = readline.createInterface({
      input: fs.createReadStream(FILE_PATH),
      crlfDelay: Infinity
    });

    for await (const line of rl) {
      if (!line.trim()) continue;

      const [city, cars] = line.trim().split(/\s+/);
      const number = parseInt(cars);

      const data = {
        city,
        cars: number,
        status: classify(number)
      };

      await redis.hSet("traffic", city, JSON.stringify(data));
    }

    const all = await redis.hGetAll("traffic");
    broadcast(all);

    console.log("✅ Redis updated & frontend notified");
  }

  fs.watchFile(FILE_PATH, { interval: 1000 }, async () => {
    console.log("📢 traffic_result.txt changed");
    await loadFileToRedis();
  });

  // 🌐 REST API
  app.get("/traffic", async (req, res) => {
    const data = await redis.hGetAll("traffic");
    res.json(data);
  });

  // First load
  await loadFileToRedis();
})();
