require("dotenv").config({ quiet: true });
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const path = require("path");
const createUserRouter = require("./src/routes/userRoutes");
const createEmployeeRouter = require("./src/routes/employeeRoutes");
const {
  createAuthenticationLimiter,
  createGeneralLimiter,
} = require("./src/middleware/rateLimiters");
const {
  errorHandler,
  notFoundHandler,
} = require("./src/middleware/errorHandler");
const { databaseStatus } = require("./src/config/database");
const { getJwtSecret } = require("./src/services/tokenService");
const logger = require("./src/config/logger");

const app = express();
app.disable("x-powered-by");
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
// Log the path, never the body, password or Authorization header.
morgan.token("safe-path", (req) => req.originalUrl.split("?")[0]);
app.use(
  morgan(":method :safe-path :status :response-time ms", {
    stream: logger.stream,
    skip: () => process.env.NODE_ENV === "test",
  }),
);
app.use(express.json({ limit: "100kb" }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.get("/health", (_req, res) => {
  const status = databaseStatus();
  res.status(status === "connected" ? 200 : 503).json({
    success: status === "connected",
    status: status === "connected" ? "ok" : "degraded",
    database: { status },
  });
});
app.use("/api", (_req, _res, next) => {
  try {
    getJwtSecret();
    next();
  } catch (error) {
    next(error);
  }
});
app.use("/api", createGeneralLimiter());
app.use(
  "/api/v1/user",
  createUserRouter({ authenticationLimiter: createAuthenticationLimiter() }),
);
app.use("/api/v1/emp", createEmployeeRouter());
app.use(notFoundHandler);
app.use(errorHandler);
module.exports = app;
