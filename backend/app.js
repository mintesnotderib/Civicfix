
import "dotenv/config";

import express from "express";
import cors from "cors";
import multer from "multer";

import authRoutes from "./routes/authRoutes.js";
import workerApplicationRoutes from "./routes/workerApplicationRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import adminReportRoutes from "./routes/adminReportRoutes.js";
import workerTaskRoutes from "./routes/workerTaskRoutes.js";
import residentDashboardRoutes from "./routes/residentDashboardRoutes.js";

const app = express();

// CORS configuration
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// Request body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Welcome route
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to CivicFix API",
    version: "1.0.0",
  });
});

// Health check
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "CivicFix API is healthy",
    environment: process.env.NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/worker-applications", workerApplicationRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/admin/reports", adminReportRoutes);
app.use("/api/worker/tasks", workerTaskRoutes);
app.use("/api/resident/dashboard", residentDashboardRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("API Error:", err.message);

  if (err instanceof multer.MulterError) {
    const messages = {
      LIMIT_FILE_SIZE: "Each image must be 5 MB or smaller.",
      LIMIT_FILE_COUNT: "You can upload a maximum of 5 images.",
      LIMIT_UNEXPECTED_FILE:
        "Unexpected image field. Use the field name 'images'.",
    };

    return res.status(400).json({
      success: false,
      message: messages[err.code] || "Image upload failed.",
    });
  }

  const statusCode = err.statusCode || 500;

  res.status(statusCode).json({
    success: false,
    message:
      process.env.NODE_ENV === "production"
        ? statusCode === 500
          ? "Internal server error"
          : err.message
        : err.message || "Internal server error",
  });
});

export default app;
