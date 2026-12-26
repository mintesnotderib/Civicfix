
import express from "express";

import {
  getMyTasks,
  getCompletedTasks,
  getTaskById,
  startTask,
  addWorkUpdate,
  resolveTask,
} from "../controllers/workerTaskController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import {
  uploadReportImages,
} from "../middleware/uploadMiddleware.js";

const router = express.Router();

// All routes require an authenticated field worker.
router.use(protect);
router.use(authorize("fieldWorker"));

// List active assigned tasks.
router.get("/", getMyTasks);

// List completed tasks.
router.get("/completed", getCompletedTasks);

// View an individual task.
router.get("/:id", getTaskById);

// Start working on a task.
router.patch("/:id/start", startTask);

// Submit progress notes and optional images.
router.post(
  "/:id/updates",
  uploadReportImages,
  addWorkUpdate
);

// Resolve a task with completion evidence.
router.patch(
  "/:id/resolve",
  uploadReportImages,
  resolveTask
);

export default router;
