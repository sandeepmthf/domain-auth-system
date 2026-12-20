
import "dotenv/config";

import express from "express";
import cors from "cors";
import { rateLimit } from "express-rate-limit";

import "./config/firebase.js";
import connectDatabase from "./config/database.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";

const app = express();

// Never advertise the server framework
app.disable("x-powered-by");

// Behind a reverse proxy (nginx, Render, Railway, …) the client IP comes from
// X-Forwarded-For, which rate limiting needs. Enable only when deployed.
if (process.env.TRUST_PROXY) {
  app.set("trust proxy", Number(process.env.TRUST_PROXY));
}

// Baseline security headers for a JSON API
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");

  if (process.env.NODE_ENV === "production") {
    res.setHeader(
      "Strict-Transport-Security",
      "max-age=15552000; includeSubDomains"
    );
  }

  next();
});

// Allow only configured web origins
const allowedOrigins = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

// Reject unapproved browser origins with a controlled response instead of
// letting the request reach a route handler. Requests without an Origin
// header (native Android/iOS apps, curl, server-to-server) are unaffected.
app.use((req, res, next) => {
  const { origin } = req.headers;

  if (origin && !allowedOrigins.includes(origin)) {
    return res.status(403).json({
      success: false,
      message: "Origin not allowed by CORS policy.",
    });
  }

  return next();
});

app.use(
  cors({
    origin: (origin, callback) => {
      // Reflect only approved origins. Origin-less (native) requests receive
      // no CORS headers, which is correct because they do not use them.
      if (origin && allowedOrigins.includes(origin)) {
        return callback(null, origin);
      }

      return callback(null, false);
    },
    methods: ["GET", "POST", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    maxAge: 86400,
  })
);

// Explicit request body size limit
app.use(express.json({ limit: "100kb" }));

// Rate limiting
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many authentication requests. Please try again later.",
  },
});

app.use("/api", globalLimiter);
app.use("/api/auth", authLimiter);

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/user", userRoutes);
app.use("/api/admin", adminRoutes);

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Domain Auth API is running!",
  });
});

// JSON 404 for unknown routes
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found.",
  });
});

// Central error handler: JSON responses only, never stack traces
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || err.status || 500;
  const isClientError = statusCode >= 400 && statusCode < 500;

  if (statusCode >= 500) {
    console.error("Unhandled error:", err);
  }

  return res.status(statusCode).json({
    success: false,
    message: isClientError
      ? err.message || "Invalid request."
      : "Something went wrong.",
  });
});

const PORT = process.env.PORT || 5000;

// Connect database before starting server
const startServer = async () => {
  try {
    await connectDatabase();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
