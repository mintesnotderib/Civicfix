
import mongoose from "mongoose";
import Report from "../models/Report.js";
import User from "../models/User.js";

// @desc Get all reports with filtering and pagination
// @route GET /api/admin/reports
// @access Admin
export const getAllReports = async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 10));

    const filter = {};

    if (req.query.status) {
      const allowedStatuses = [
        "Submitted", "Under Review", "Assigned",
        "In Progress", "Resolved", "Closed", "Rejected",
      ];

      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid report status.",
        });
      }

      filter.status = req.query.status;
    }

    if (req.query.category) {
      const allowedCategories = [
        "Roads", "Water", "Electricity",
        "Waste", "Drainage", "Streetlights", "Other",
      ];

      if (!allowedCategories.includes(req.query.category)) {
        return res.status(400).json({
          success: false,
          message: "Invalid report category.",
        });
      }

      filter.category = req.query.category;
    }

    if (req.query.priority) {
      const allowedPriorities = ["Low", "Medium", "High", "Urgent"];

      if (!allowedPriorities.includes(req.query.priority)) {
        return res.status(400).json({
          success: false,
          message: "Invalid report priority.",
        });
      }

      filter.priority = req.query.priority;
    }

    if (req.query.search?.trim()) {
      const search = req.query.search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
        { "location.address": { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;

    const [reports, totalReports] = await Promise.all([
      Report.find(filter)
        .populate("resident", "fullName email phone")
        .populate("assignedTo", "fullName email phone")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Report.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      reports,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalReports / limit),
        totalReports,
        hasNextPage: page * limit < totalReports,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get one report for administrative review
// @route GET /api/admin/reports/:id
// @access Admin
export const getAdminReportById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID.",
      });
    }

    const report = await Report.findById(id)
      .populate("resident", "fullName email phone")
      .populate("assignedTo", "fullName email phone")
      .populate("statusHistory.changedBy", "fullName role")
      .lean();

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }

    return res.status(200).json({
      success: true,
      report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Review a submitted report
// @route PATCH /api/admin/reports/:id/review
// @access Admin
export const reviewReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID.",
      });
    }

    if (!["Under Review", "Rejected"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Review status must be Under Review or Rejected.",
      });
    }

    if (
      status === "Rejected" &&
      (typeof rejectionReason !== "string" ||
        rejectionReason.trim().length < 5 ||
        rejectionReason.trim().length > 1000)
    ) {
      return res.status(400).json({
        success: false,
        message: "A rejection reason between 5 and 1000 characters is required.",
      });
    }

    const report = await Report.findById(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }

    if (!["Submitted", "Under Review"].includes(report.status)) {
      return res.status(400).json({
        success: false,
        message: `This report cannot be reviewed because its current status is ${report.status}.`,
      });
    }

    report.status = status;
    report.rejectionReason =
      status === "Rejected" ? rejectionReason.trim() : "";

    report.statusHistory.push({
      status,
      note:
        status === "Rejected"
          ? `Report rejected: ${rejectionReason.trim()}`
          : "Report accepted for administrative review.",
      changedBy: req.user._id,
    });

    await report.save();

    return res.status(200).json({
      success: true,
      message:
        status === "Rejected"
          ? "Report rejected successfully."
          : "Report moved to Under Review successfully.",
      report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Assign a report to a field worker
// @route PATCH /api/admin/reports/:id/assign
// @access Admin
export const assignReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { workerId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(workerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid field worker ID.",
      });
    }

    const worker = await User.findOne({
      _id: workerId,
      role: "fieldWorker",
      accountStatus: "active",
    }).select("fullName email role");

    if (!worker) {
      return res.status(404).json({
        success: false,
        message: "Active field worker not found.",
      });
    }

    const report = await Report.findById(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }

    if (report.status !== "Under Review") {
      return res.status(400).json({
        success: false,
        message: "Only reports under review can be assigned.",
      });
    }

    report.assignedTo = worker._id;
    report.status = "Assigned";

    report.statusHistory.push({
      status: "Assigned",
      note: `Report assigned to field worker ${worker.fullName}.`,
      changedBy: req.user._id,
    });

    await report.save();

    return res.status(200).json({
      success: true,
      message: "Report assigned successfully.",
      report,
      worker,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Update report priority
// @route PATCH /api/admin/reports/:id/priority
// @access Admin
export const updateReportPriority = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { priority } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID.",
      });
    }

    const allowedPriorities = ["Low", "Medium", "High", "Urgent"];

    if (!allowedPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: "Priority must be Low, Medium, High, or Urgent.",
      });
    }

    const report = await Report.findById(id);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: "Report not found.",
      });
    }

    const previousPriority = report.priority;

    if (previousPriority === priority) {
      return res.status(200).json({
        success: true,
        message: `Report priority is already ${priority}.`,
        report,
      });
    }

    report.priority = priority;
    await report.save();

    return res.status(200).json({
      success: true,
      message: `Report priority updated from ${previousPriority} to ${priority}.`,
      report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get admin dashboard statistics and recent reports
// @route GET /api/admin/reports/stats
// @access Admin
export const getAdminDashboardStats = async (req, res, next) => {
  try {
    const [
      totalReports,
      pendingReview,
      resolvedReports,
      reportsInProgress,
      registeredUsers,
      activeWorkers,
      pendingWorkerApplications,
      recentReports,
    ] = await Promise.all([
      Report.countDocuments(),
      Report.countDocuments({
        status: { $in: ["Submitted", "Under Review"] },
      }),
      Report.countDocuments({
        status: { $in: ["Resolved", "Closed"] },
      }),
      Report.countDocuments({
        status: { $in: ["Assigned", "In Progress"] },
      }),
      User.countDocuments(),
      User.countDocuments({
        role: "fieldWorker",
        accountStatus: "active",
      }),
      User.countDocuments({
        "workerApplication.status": "pending",
      }),
      Report.find()
        .populate("resident", "fullName")
        .populate("assignedTo", "fullName")
        .select("title category status priority location createdAt resident assignedTo")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalReports,
        pendingReview,
        resolvedReports,
        reportsInProgress,
        registeredUsers,
        activeWorkers,
        pendingWorkerApplications,
      },
      recentReports,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get admin dashboard analytics
// @route GET /api/admin/reports/analytics
// @access Admin
export const getAdminAnalytics = async (req, res, next) => {
  try {
    const now = new Date();
    const startDate = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5, 1)
    );

    const [categoryBreakdown, statusBreakdown, monthlyData] =
      await Promise.all([
        Report.aggregate([
          {
            $group: {
              _id: "$category",
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
        ]),
        Report.aggregate([
          {
            $group: {
              _id: "$status",
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
        ]),
        Report.aggregate([
          {
            $match: {
              createdAt: { $gte: startDate },
            },
          },
          {
            $group: {
              _id: {
                year: { $year: "$createdAt" },
                month: { $month: "$createdAt" },
              },
              count: { $sum: 1 },
            },
          },
          { $sort: { "_id.year": 1, "_id.month": 1 } },
        ]),
      ]);

    const monthlyReports = [];

    for (let i = 0; i < 6; i++) {
      const date = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 5 + i, 1)
      );

      const year = date.getUTCFullYear();
      const month = date.getUTCMonth() + 1;

      const existingMonth = monthlyData.find(
        (item) => item._id.year === year && item._id.month === month
      );

      monthlyReports.push({
        month: date.toLocaleDateString("en-US", {
          month: "short",
          timeZone: "UTC",
        }),
        year,
        count: existingMonth?.count || 0,
      });
    }

    return res.status(200).json({
      success: true,
      analytics: {
        categoryBreakdown: categoryBreakdown.map((item) => ({
          category: item._id,
          count: item.count,
        })),
        statusBreakdown: statusBreakdown.map((item) => ({
          status: item._id,
          count: item.count,
        })),
        monthlyReports,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get active field workers for report assignment
// @route GET /api/admin/reports/workers
// @access Admin
export const getActiveWorkers = async (req, res, next) => {
  try {
    const workers = await User.find({
      role: "fieldWorker",
      accountStatus: "active",
    })
      .select("fullName email phone")
      .sort({ fullName: 1 })
      .lean();

    return res.status(200).json({
      success: true,
      count: workers.length,
      workers,
    });
  } catch (error) {
    next(error);
  }
};
