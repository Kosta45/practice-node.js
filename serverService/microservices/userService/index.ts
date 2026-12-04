import "dotenv/config";
import express, { type Request, type Response } from "express";
import redis from "../redis/redis.js";

const app = express();
app.use(express.json());

const PORT = Number(process.env.USERS_PORT ?? 3001);
const CHANNEL = "user.created";

app.post("/users/create", async (req: Request, res: Response) => {
  try {
    const { name, email } = req.body;

    if (typeof name !== "string" || typeof email !== "string") {
      return res.status(400).json({
        message: "Name and email must be strings",
      });
    }

    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (normalizedName.length < 2 || normalizedName.length > 50) {
      return res.status(400).json({
        message: "Name must be between 2 and 50 characters",
      });
    }

    if (
      normalizedEmail.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        message: "Invalid email address",
      });
    }

    const id = await redis.incr("users:nextId");

    const user = {
      id,
      name: normalizedName,
      email: normalizedEmail,
      createdAt: new Date().toISOString(),
    };

    await redis.set(`user:${id}`, JSON.stringify(user));

    await redis.publish(CHANNEL, JSON.stringify(user));

    return res.status(201).json({
      message: "User created successfully",
      user,
    });
  } catch (error) {
    console.error("Create user error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

app.get("/users/:id", async (req: Request, res: Response) => {
  try {
    const user = await redis.get(`user:${req.params.id}`);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.json(JSON.parse(user));
  } catch (error) {
    console.error("Get user error:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
});

const startServer = async () => {
  try {
    await redis.connect();

    app.listen(PORT, () => {
      console.log(`UserService running on port ${PORT}`);
    });
  } catch (error) {
    console.error("UserService startup error:", error);
    process.exit(1);
  }
};

startServer();
