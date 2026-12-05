import "dotenv/config";

import { createServer } from "node:http";
import app from "./app.js";
import AppDataSource from "./db/data-source.js";
import { initSocket } from "./socket.js";

const host = process.env.HOST ?? "0.0.0.0";
const port = Number(process.env.PORT) || 8000;

const httpServer = createServer(app);

initSocket(httpServer);

const startServer = async () => {
  try {
    await AppDataSource.initialize();

    httpServer.listen(port, host, () => {
      console.log(`Server listening on ${host}:${port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
