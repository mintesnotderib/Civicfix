
import mongoose from "mongoose";
import Report from "../models/Report.js";
import {
  uploadImage,
  deleteImage,
} from "../services/cloudinaryService.js";

// @desc    Create a new report
// @route   POST /api/reports
// @access  Resident
export const createReport = async (req, res, next) => {
  const uploadedImages = [];

  try {
    const { title, description, category } = req.body;

    let location;

    try {
      location =
        typeof req.body.location === "string"
          ? JSON.parse(req.body.location)
          : req.body.location;
    } catch {
      return res.status(400).json({
        success: false,
        message: "Invalid location data. Please provide valid JSON.",
      });
    }

    if (!location || typeof location !== "object") {
      return res.status(400).json({
        success: false,
        message: "Report location is required.",
      });
    }

    location = {
      address: location.address?.trim(),
      latitude: Number(location.latitude),
      longitude: Number(location.longitude),
    };

    if (
      !location.address ||
      !Number.isFinite(location.latitude) ||
      !Number.isFinite(location.longitude) ||
      location.latitude < -90 ||
      location.latitude > 90 ||
      location.longitude < -180 ||
      location.longitude > 180
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid address and GPS coordinates.",
      });
    }

    const files = req.files || [];

    for (const file of files) {
      const image = await uploadImage(file.buffer);
      uploadedImages.push(image);
    }

    const report = await Report.create({
      title,
      description,
      category,
      location,
      images: uploadedImages,
      resident: req.user._id,
      status: "Submitted",
      statusHistory: [
        {
          status: "Submitted",
          note: "Report submitted by resident.",
          changedBy: req.user._id,
        },
      ],
    });

    return res.status(201).json({
      success: true,
      message: "Report submitted successfully.",
      report,
    });
  } catch (error) {
    await Promise.allSettled(
      uploadedImages.map((image) => deleteImage(image.publicId))
    );

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next(error);
  }
};

// @desc    Get all reports belonging to the logged-in resident
// @route   GET /api/reports/my-reports
// @access  Resident
export const getMyReports = async (req, res, next) => {
  try {
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      50,
      Math.max(1, Number.parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    const [reports, totalReports] = await Promise.all([
      Report.find({ resident: req.user._id })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      Report.countDocuments({ resident: req.user._id }),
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

// @desc    Get one report with its complete tracking information
// @route   GET /api/reports/:id
// @access  Resident
export const getReportById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID.",
      });
    }

    const report = await Report.findOne({
      _id: id,
      resident: req.user._id,
    })
      .populate("assignedTo", "fullName role")
      .populate("resolution.completedBy", "fullName role")
      .populate("statusHistory.changedBy", "fullName role")
      .populate("workUpdates.createdBy", "fullName role")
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

// @desc    Confirm that a reported issue has been resolved
// @route   PATCH /api/reports/:id/confirm-resolution
// @access  Resident
export const confirmReportResolution = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID.",
      });
    }

    const report = await Report.findOneAndUpdate(
      {
        _id: id,
        resident: req.user._id,
        status: "Resolved",
      },
      {
        $set: {
          status: "Closed",
        },
        $push: {
          statusHistory: {
            status: "Closed",
            note: "Resident confirmed that the issue has been resolved.",
            changedBy: req.user._id,
          },
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!report) {
      const existingReport = await Report.findOne({
        _id: id,
        resident: req.user._id,
      }).select("status");

      if (!existingReport) {
        return res.status(404).json({
          success: false,
          message: "Report not found.",
        });
      }

      return res.status(400).json({
        success: false,
        message: `This report cannot be confirmed because its current status is ${existingReport.status}.`,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Report resolution confirmed successfully.",
      report,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reopen a resolved report if the issue is not fixed
// @route   PATCH /api/reports/:id/reopen
// @access  Resident
export const reopenReport = async (req, res, next) => {
  try {
    const { id } = req.params;
    const reason = req.body.reason?.trim();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid report ID.",
      });
    }

    if (!reason || reason.length < 5 || reason.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Please provide a reason between 5 and 1000 characters.",
      });
    }

    const report = await Report.findOneAndUpdate(
      {
        _id: id,
        resident: req.user._id,
        status: "Resolved",
        assignedTo: { $ne: null },
      },
      {
        $set: {
          status: "In Progress",
          resolution: null,
        },
        $push: {
          statusHistory: {
            status: "In Progress",
            note: `Resident reopened the report: ${reason}`,
            changedBy: req.user._id,
          },
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    );

    if (!report) {
      const existingReport = await Report.findOne({
        _id: id,
        resident: req.user._id,
      }).select("status assignedTo");

      if (!existingReport) {
        return res.status(404).json({
          success: false,
          message: "Report not found.",
        });
      }

      if (existingReport.status !== "Resolved") {
        return res.status(400).json({
          success: false,
          message: "Only resolved reports can be reopened.",
        });
      }

      if (!existingReport.assignedTo) {
        return res.status(400).json({
          success: false,
          message: "This report has no assigned field worker.",
        });
      }

      return res.status(409).json({
        success: false,
        message: "The report could not be reopened. Please try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message:
        "Report reopened successfully. The assigned field worker can continue working on it.",
      report,
    });
  } catch (error) {
    next(error);
  }
};
