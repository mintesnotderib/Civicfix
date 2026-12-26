import express from "express";

import {
  createReport,
  getMyReports,
  getReportById,
  confirmReportResolution,
  reopenReport,
} from "../controllers/reportController.js";

import { protect, authorize } from "../middleware/authMiddleware.js";
import { uploadReportImages } from "../middleware/uploadMiddleware.js";

const router = express.Router();

// All report routes require authentication and resident role.
router.use(protect);
router.use(authorize("resident"));

// Create a report with optional images.
router.post("/", uploadReportImages, createReport);

// Get the logged-in resident's reports.
router.get("/my-reports", getMyReports);

// Confirm that a resolved report is fixed.
router.patch("/:id/confirm-resolution", confirmReportResolution);

// Reopen a resolved report if the issue is not fixed.
router.patch("/:id/reopen", reopenReport);

// Get one report with tracking information.
router.get("/:id", getReportById);

export default router;