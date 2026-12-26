
import express from "express";

import {
  getAllReports,
  getAdminReportById,
  reviewReport,
  assignReport,
  updateReportPriority,
  getAdminDashboardStats,
  getAdminAnalytics,
  getActiveWorkers,
} from "../controllers/adminReportController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Protect all admin report routes.
router.use(protect);
router.use(authorize("admin"));

// Admin dashboard statistics.
router.get("/stats", getAdminDashboardStats);

// Admin dashboard analytics.
router.get("/analytics", getAdminAnalytics);

// Get active field workers.
router.get("/workers", getActiveWorkers);

// Get all reports with filtering and pagination.
router.get("/", getAllReports);

// Update report priority.
router.patch("/:id/priority", updateReportPriority);

// Review or reject a report.
router.patch("/:id/review", reviewReport);

// Assign a report to a field worker.
router.patch("/:id/assign", assignReport);

// Get one report by ID.
router.get("/:id", getAdminReportById);

export default router;
