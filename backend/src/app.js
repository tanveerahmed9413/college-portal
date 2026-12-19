
import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import { env } from "./config/env.js";
import { checkImageKit } from "./services/imagekit.service.js";
import { apiLimiter } from "./middleware/rateLimiter.middleware.js";
import { notFound, errorHandler } from "./middleware/error.middleware.js";

import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import facultyRoutes from "./routes/faculty.routes.js";
import studentRoutes from "./routes/student.routes.js";
import notificationRoutes from "./routes/notification.routes.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CLIENT_DIST = path.resolve(__dirname, "../public/dist");

const allowedOrigins = [
  "http://localhost:5173",
  ...env.clientUrl.split(",").map((o) => o.trim().replace(/\/+$/, "")),
].filter(Boolean);

const app = express();

app.set("trust proxy", 1);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
    contentSecurityPolicy: {
      directives: {
        ...helmet.contentSecurityPolicy.getDefaultDirectives(),
        "img-src": ["'self'", "data:", "https:"],
      },
    },
  })
);

app.use(
  cors({
    origin: (origin, cb) =>
      cb(null, !origin || allowedOrigins.includes(origin)),
    credentials: true,
  })
);

app.use("/api", apiLimiter);

app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

if (env.nodeEnv !== "test") {
  app.use(morgan("dev"));
}

// Health check
app.get("/api/health", (req, res) =>
  res.json({
    success: true,
    message: "EduNexus API is running",
  })
);

// ImageKit diagnostic: browser me /api/health/imagekit kholo -> ok:true aana chahiye
app.get("/api/health/imagekit", async (req, res) =>
  res.json(await checkImageKit())
);

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/faculty", facultyRoutes);
app.use("/api/student", studentRoutes);
app.use("/api/notifications", notificationRoutes);

// Frontend build + React Router refresh support
app.use(express.static(CLIENT_DIST));

app.get(/^\/(?!api\/).*/, (req, res, next) =>
  res.sendFile(
    path.join(CLIENT_DIST, "index.html"),
    (err) => err && next()
  )
);

app.use(notFound);
app.use(errorHandler);

export default app;
