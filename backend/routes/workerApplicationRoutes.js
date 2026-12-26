
import express from "express";

import {
  submitWorkerApplication,
  getMyWorkerApplication,
  getPendingWorkerApplications,
  reviewWorkerApplication,
} from "../controllers/workerApplicationController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

// Resident routes
router.post(
  "/",
  protect,
  authorize("resident"),
  submitWorkerApplication
);

router.get(
  "/me",
  protect,
  authorize("resident"),
  getMyWorkerApplication
);

// Admin routes
router.get(
  "/admin/pending",
  protect,
  authorize("admin"),
  getPendingWorkerApplications
);

router.patch(
  "/:userId/review",
  protect,
  authorize("admin"),
  reviewWorkerApplication
);

export default router;
