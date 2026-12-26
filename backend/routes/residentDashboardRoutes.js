import express from "express";
import { getResidentDashboard } from "../controllers/residentDashboardController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", protect, authorize("resident"), getResidentDashboard);

export default router;