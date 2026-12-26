import Report from "../models/Report.js";

// @desc Get resident dashboard statistics and recent reports
// @route GET /api/resident/dashboard
// @access Private (Resident)
export const getResidentDashboard = async (req, res, next) => {
  try {
    const residentId = req.user._id;

    const [
      totalReports,
      pendingReports,
      inProgressReports,
      resolvedReports,
      rejectedReports,
      recentReports,
    ] = await Promise.all([
      Report.countDocuments({ resident: residentId }),

      Report.countDocuments({
        resident: residentId,
        status: { $in: ["Submitted", "Under Review"] },
      }),

      Report.countDocuments({
        resident: residentId,
        status: { $in: ["Assigned", "In Progress"] },
      }),

      Report.countDocuments({
        resident: residentId,
        status: { $in: ["Resolved", "Closed"] },
      }),

      Report.countDocuments({
        resident: residentId,
        status: "Rejected",
      }),

      Report.find({ resident: residentId })
        .select("title category status priority location.address createdAt")
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalReports,
        pendingReports,
        inProgressReports,
        resolvedReports,
        rejectedReports,
      },
      recentReports,
    });
  } catch (error) {
    next(error);
  }
};