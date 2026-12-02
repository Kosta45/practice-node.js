import "dotenv/config";
import express, { type Request, type Response } from "express";
import { createClient } from "redis";
import { appendFile } from "node:fs/promises";
import path from "node:path";

const app = express();
app.use(express.json());

const PORT = Number(process.env.LOGGER_PORT ?? 3002);
const CHANNEL = "user.created";

const subscriber = createClient({
  url: process.env.REDIS_URL ?? "redis://localhost:6379",
});

subscriber.on("error", (error) => {
  console.error("Redis subscriber error:", error);
});

const logDirectory = path.resolve("logs");
const logFile = path.join(logDirectory, "app.log");

const writeLog = async (data: unknown) => {
  await appendFile(
    logFile,
    `${JSON.stringify({
      timestamp: new Date().toISOString(),
      data,
    })}\n`,
    "utf-8",
  );
};

app.post("/logs", async (req: Request, res: Response) => {
  try {
    await writeLog(req.body);

    return res.status(201).json({
      message: "Log saved successfully",
    });
  } catch (error) {
    console.error("Logging error:", error);
    return res.status(500).json({
      message: "Failed to save log",
    });
  }
});

const startServer = async () => {
  try {
    await subscriber.connect();

    await subscriber.subscribe(CHANNEL, async (message) => {
      try {
        const user = JSON.parse(message);
        await writeLog({
          event: "user.created",
          user,
        });

        console.log("New user logged:", user.email);
      } catch (error) {
        console.error("Failed to process Redis message:", error);
      }
    });

    app.listen(PORT, () => {
      console.log(`LoggingService running on port ${PORT}`);
    });
  } catch (error) {
    console.error("LoggingService startup error:", error);
    process.exit(1);
  }
};

startServer();
