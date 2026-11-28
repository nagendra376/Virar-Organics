import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import { AppError } from "./utils/AppError.js";
import {
  errorHandler
} from "./middleware/error.middleware.js";
import authRoutes from "./routes/auth.routes.js";
import productRoutes from "./routes/product.routes.js";

const app = express();

app.use(helmet());


app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true
  })
);



app.use(express.json({ limit: "1mb" }));

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 200
  })
);

app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "Virar Organics API is running"
  });
});

// Feature routes will be registered here.
app.use("/api/auth", authRoutes);

app.use("/api/products", productRoutes);

// Handle unknown routes
app.use((_req, _res, next) => {
  next(new AppError("Route not found", 404));
});

// Error handler must be last
app.use(errorHandler);

export default app;