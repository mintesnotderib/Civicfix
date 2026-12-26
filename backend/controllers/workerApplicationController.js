
import User from "../models/User.js";

// @desc Submit a field worker application
// @route POST /api/worker-applications
// @access Resident
export const submitWorkerApplication = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (message !== undefined && typeof message !== "string") {
      return res.status(400).json({
        success: false,
        message: "Application message must be text",
      });
    }

    if (message && message.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Application message cannot exceed 1000 characters",
      });
    }

    const user = await User.findById(req.user._id);

    if (user.role !== "resident") {
      return res.status(403).json({
        success: false,
        message: "Only residents can apply to become field workers",
      });
    }

    const application = user.workerApplication;

    if (application.status === "pending") {
      return res.status(409).json({
        success: false,
        message: "You already have a pending application",
      });
    }

    if (application.status === "approved") {
      return res.status(409).json({
        success: false,
        message: "Your field worker application has already been approved",
      });
    }

    user.workerApplication = {
      status: "pending",
      message: message?.trim() || "",
      submittedAt: new Date(),
      reviewedAt: null,
      reviewedBy: null,
      rejectionReason: "",
    };

    await user.save();

    return res.status(201).json({
      success: true,
      message: "Field worker application submitted successfully",
      application: user.workerApplication,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get the current resident's application
// @route GET /api/worker-applications/me
// @access Resident
export const getMyWorkerApplication = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      application: req.user.workerApplication,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get all pending field worker applications
// @route GET /api/worker-applications/admin/pending
// @access Admin
export const getPendingWorkerApplications = async (req, res, next) => {
  try {
    const applications = await User.find({
      role: "resident",
      "workerApplication.status": "pending",
    })
      .select("-password")
      .sort({ "workerApplication.submittedAt": 1 });

    return res.status(200).json({
      success: true,
      count: applications.length,
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// @desc Approve or reject a field worker application
// @route PATCH /api/worker-applications/:userId/review
// @access Admin
export const reviewWorkerApplication = async (req, res, next) => {
  try {
    const { action, rejectionReason } = req.body;
    const { userId } = req.params;

    if (!["approve", "reject"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be approve or reject",
      });
    }

    if (
      action === "reject" &&
      (!rejectionReason ||
        typeof rejectionReason !== "string" ||
        rejectionReason.trim().length < 5)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a rejection reason of at least 5 characters",
      });
    }

    if (
      action === "reject" &&
      rejectionReason.trim().length > 500
    ) {
      return res.status(400).json({
        success: false,
        message: "Rejection reason cannot exceed 500 characters",
      });
    }

    const updates = {
      "workerApplication.status":
        action === "approve" ? "approved" : "rejected",
      "workerApplication.reviewedAt": new Date(),
      "workerApplication.reviewedBy": req.user._id,
      "workerApplication.rejectionReason":
        action === "reject" ? rejectionReason.trim() : "",
    };

    if (action === "approve") {
      updates.role = "fieldWorker";
    }

    // Only review an account that is still a resident with a pending application.
    // This also prevents two admins from reviewing the same application.
    const user = await User.findOneAndUpdate(
      {
        _id: userId,
        role: "resident",
        "workerApplication.status": "pending",
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Pending application not found or already reviewed",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        action === "approve"
          ? "Application approved. User is now a field worker."
          : "Application rejected successfully",
      user,
    });
  } catch (error) {
    next(error);
  }
};
