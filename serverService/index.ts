// import "dotenv/config";
// import express, {
//   type NextFunction,
//   type Request,
//   type Response,
// } from "express";
// import logger from "./logger.js";
// import path from "node:path";
// import { fileURLToPath } from "node:url";
// import NewspostsService from "./NewspostsService.js";
// import errorHandler from "./errors/errorHandler.js";
// import { NewspostsServiceError } from "./errors/NewspostsServiceError.js";
// import AuthController from "./auth/AuthController.js";
// import passport from "passport";
// import localStrategy from "./auth/strategies/LocalStrategy.js";
// import jwtStrategy from "./auth/strategies/JwtStretegy.js";
// import UserController from "./controllers/UserController.js";
// import AppDataSource from "./db/data-source.js";

// const app = express();
// app.use(express.json());
// passport.use("local", localStrategy);
// passport.use("jwt", jwtStrategy);

// app.use(passport.initialize());

// app.use((req: Request, res: Response, next: NextFunction) => {
//   logger.info("Incoming request", {
//     method: req.method,
//     url: req.originalUrl,
//     body: req.body,
//   });

//   next();
// });

// const host = process.env.HOST;
// const port = Number(process.env.PORT);

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

// const clientPath = path.resolve(__dirname, "../clientService/dist");

// app.use(express.static(clientPath));

// app.get("/", (req: Request, res: Response) => {
//   res.sendFile(path.join(clientPath, "index.html"));
// });

// app.get(
//   "/api/newsposts/error",
//   (req: Request, res: Response, next: NextFunction) => {
//     throw new NewspostsServiceError("Test service error");
//   },
// );

// app.get(
//   "/api/newsposts/",
//   (req: Request, res: Response, next: NextFunction) => {
//     try {
//       const page = Number(req.query.page ?? 0);
//       const size = Number(req.query.size ?? 10);

//       const posts = NewspostsService.getAll({ page, size });
//       return res.status(200).json(posts);
//     } catch (err) {
//       next(err);
//     }
//   },
// );

// app.get(
//   "/api/newsposts/:id",
//   (req: Request, res: Response, next: NextFunction) => {
//     try {
//       const id = req.params.id;

//       if (typeof id !== "string") {
//         return res.status(400).json({
//           message: "Invalid ID",
//         });
//       }

//       const post = NewspostsService.getById(id);

//       if (!post) {
//         return res.status(404).json({
//           message: "News post not found.",
//         });
//       }

//       return res.status(200).json(post);
//     } catch (err) {
//       next(err);
//     }
//   },
// );

// app.post(
//   "/api/newsposts/",
//   (req: Request, res: Response, next: NextFunction) => {
//     try {
//       console.log("Request body:", req.body);

//       const post = NewspostsService.create(req.body);

//       console.log("Post created:", post);
//       res.status(201).json(post);
//     } catch (err) {
//       next(err);
//     }
//   },
// );

// app.put(
//   "/api/newsposts/:id",
//   (req: Request, res: Response, next: NextFunction) => {
//     try {
//       const id = req.params.id;

//       if (typeof id !== "string") {
//         return res.status(400).json({
//           message: "Invalid ID",
//         });
//       }

//       const post = NewspostsService.getById(id);
//       const updates = req.body;

//       if (!post || !updates) {
//         return res.status(404).json({
//           message: "News post not found.",
//         });
//       }

//       const updatedPost = NewspostsService.update(id, updates);

//       if (!updatedPost) {
//         return res.status(404).json({
//           message: "News post not found.",
//         });
//       }

//       return res.status(200).json(updatedPost);
//     } catch (err) {
//       next(err);
//     }
//   },
// );

// app.delete(
//   "/api/newsposts/:id",
//   (req: Request, res: Response, next: NextFunction) => {
//     try {
//       const id = req.params.id;

//       if (typeof id !== "string") {
//         return res.status(400).json({
//           message: "Invalid ID",
//         });
//       }

//       const post = NewspostsService.getById(id);

//       if (!post) {
//         return res.status(404).json({
//           message: "News post not found.",
//         });
//       }

//       NewspostsService.delete(id);
//       return res.status(200).json(post);
//     } catch (err) {
//       next(err);
//     }
//   },
// );

// app.post("/auth/register", AuthController.register);
// app.post("/auth/login", AuthController.login);
// app.get(
//   "/user",
//   passport.authenticate("jwt", { session: false }),
//   UserController.getUser,
// );

// app.get("/{*splat}", (req: Request, res: Response) => {
//   res.sendFile(path.join(clientPath, "index.html"));
// });

// app.use(errorHandler);
// app.listen(port, host, () => {
//   console.log(`Example app listensing on sport ${host}:${port}`);
// });

import "dotenv/config";

import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";

import logger from "./logger.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

import NewspostsService from "./NewspostsService.js";
import errorHandler from "./errors/errorHandler.js";
import { NewspostsServiceError } from "./errors/NewspostsServiceError.js";

import AuthController from "./auth/AuthController.js";
import passport from "passport";
import localStrategy from "./auth/strategies/LocalStrategy.js";
import jwtStrategy from "./auth/strategies/JwtStretegy.js";
import UserController from "./controllers/UserController.js";

import AppDataSource from "./db/data-source.js";

const app = express();

app.use(express.json());

// Passport configuration
passport.use("local", localStrategy);
passport.use("jwt", jwtStrategy);

app.use(passport.initialize());

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
  logger.info("Incoming request", {
    method: req.method,
    url: req.originalUrl,
  });

  next();
});

// Server configuration
const host = process.env.HOST;
const port = Number(process.env.PORT);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const clientPath = path.resolve(__dirname, "../clientService/dist");

// Static frontend
app.use(express.static(clientPath));

app.get("/", (req: Request, res: Response) => {
  res.sendFile(path.join(clientPath, "index.html"));
});

// Test error route
app.get(
  "/api/newsposts/error",
  (req: Request, res: Response, next: NextFunction) => {
    next(new NewspostsServiceError("Test service error"));
  },
);

// Get all newsposts
app.get(
  "/api/newsposts/",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const page = Number(req.query.page ?? 0);
      const size = Number(req.query.size ?? 10);

      if (
        !Number.isInteger(page) ||
        !Number.isInteger(size) ||
        page < 0 ||
        size < 1
      ) {
        return res.status(400).json({
          message: "Invalid pagination parameters",
        });
      }

      const posts = await NewspostsService.getAll({ page, size });

      return res.status(200).json(posts);
    } catch (err) {
      next(err);
    }
  },
);

// Get newspost by ID
app.get(
  "/api/newsposts/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          message: "Invalid ID",
        });
      }

      const post = await NewspostsService.getById(id);

      if (!post) {
        return res.status(404).json({
          message: "News post not found.",
        });
      }

      return res.status(200).json(post);
    } catch (err) {
      next(err);
    }
  },
);

// Create newspost - JWT authentication required
app.post(
  "/api/newsposts/",
  passport.authenticate("jwt", { session: false }),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const user = req.user as { id: number };

      const post = await NewspostsService.create(req.body, user.id);

      return res.status(201).json(post);
    } catch (err) {
      next(err);
    }
  },
);

// Update newspost
app.put(
  "/api/newsposts/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          message: "Invalid ID",
        });
      }

      const updatedPost = await NewspostsService.update(id, req.body);

      if (!updatedPost) {
        return res.status(404).json({
          message: "News post not found.",
        });
      }

      return res.status(200).json(updatedPost);
    } catch (err) {
      next(err);
    }
  },
);

// Delete newspost
app.delete(
  "/api/newsposts/:id",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const id = Number(req.params.id);

      if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
          message: "Invalid ID",
        });
      }

      const deletedPost = await NewspostsService.delete(id);

      if (!deletedPost) {
        return res.status(404).json({
          message: "News post not found.",
        });
      }

      return res.status(200).json(deletedPost);
    } catch (err) {
      next(err);
    }
  },
);

// Authentication
app.post("/auth/register", AuthController.register);
app.post("/auth/login", AuthController.login);

// Get authenticated user
app.get(
  "/user",
  passport.authenticate("jwt", { session: false }),
  UserController.getUser,
);

// React Router fallback
app.get("/{*splat}", (req: Request, res: Response) => {
  res.sendFile(path.join(clientPath, "index.html"));
});

// Error handler
app.use(errorHandler);

// Initialize database and start server
const startServer = async () => {
  try {
    await AppDataSource.initialize();

    console.log("Database connected successfully!");

    app.listen(port, host, () => {
      console.log(`Server listening on ${host}:${port}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
};

startServer();
