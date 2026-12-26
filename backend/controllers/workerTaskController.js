
import mongoose from "mongoose";
import Report from "../models/Report.js";
import {
  uploadImage,
  deleteImage,
} from "../services/cloudinaryService.js";

const uploadWorkImages = async (files = []) => {
  const uploadedImages = [];

  try {
    for (const file of files) {
      const image = await uploadImage(
        file.buffer,
        "civicfix/work-updates"
      );

      uploadedImages.push(image);
    }

    return uploadedImages;
  } catch (error) {
    await Promise.allSettled(
      uploadedImages.map((image) => deleteImage(image.publicId))
    );

    throw error;
  }
};

const cleanupImages = async (images = []) => {
  await Promise.allSettled(
    images.map((image) => deleteImage(image.publicId))
  );
};

// @desc Get tasks assigned to the logged-in field worker
// @route GET /api/worker/tasks
export const getMyTasks = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 10, 1),
      50
    );

    const allowedStatuses = [
      "Assigned",
      "In Progress",
      "Resolved",
      "Closed",
    ];

    const filter = {
      assignedTo: req.user._id,
    };

    if (req.query.status) {
      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid task status filter.",
        });
      }

      filter.status = req.query.status;
    } else {
      filter.status = {
        $in: ["Assigned", "In Progress"],
      };
    }

    const [tasks, total] = await Promise.all([
      Report.find(filter)
        .populate("resident", "fullName email phone")
        .sort({ priority: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Report.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: tasks.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      tasks,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve assigned tasks.",
    });
  }
};

// @desc Get completed tasks assigned to the logged-in worker
// @route GET /api/worker/tasks/completed
export const getCompletedTasks = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 10, 1),
      50
    );

    const filter = {
      assignedTo: req.user._id,
      status: {
        $in: ["Resolved", "Closed"],
      },
    };

    const [tasks, total] = await Promise.all([
      Report.find(filter)
        .populate("resident", "fullName email phone")
        .sort({ updatedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      Report.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: tasks.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      tasks,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve completed tasks.",
    });
  }
};

// @desc Get details of an assigned task
// @route GET /api/worker/tasks/:id
export const getTaskById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID.",
      });
    }

    const task = await Report.findOne({
      _id: req.params.id,
      assignedTo: req.user._id,
    })
      .populate("resident", "fullName email phone")
      .populate("statusHistory.changedBy", "fullName role")
      .populate("workUpdates.createdBy", "fullName role");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Task not found or not assigned to you.",
      });
    }

    return res.status(200).json({
      success: true,
      task,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to retrieve task details.",
    });
  }
};

// @desc Start an assigned task
// @route PATCH /api/worker/tasks/:id/start
export const startTask = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID.",
      });
    }

    const task = await Report.findOneAndUpdate(
      {
        _id: req.params.id,
        assignedTo: req.user._id,
        status: "Assigned",
      },
      {
        $set: {
          status: "In Progress",
        },
        $push: {
          statusHistory: {
            status: "In Progress",
            note: "Field worker started working on this task.",
            changedBy: req.user._id,
          },
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!task) {
      const existingTask = await Report.exists({
        _id: req.params.id,
        assignedTo: req.user._id,
      });

      if (!existingTask) {
        return res.status(404).json({
          success: false,
          message: "Task not found or not assigned to you.",
        });
      }

      return res.status(400).json({
        success: false,
        message: "Only assigned tasks can be started.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task started successfully.",
      task,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to start task.",
    });
  }
};

// @desc Add a progress note and optional images
// @route POST /api/worker/tasks/:id/updates
export const addWorkUpdate = async (req, res) => {
  let uploadedImages = [];

  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID.",
      });
    }

    const note = req.body.note?.trim();

    if (!note || note.length < 5 || note.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Progress note must be between 5 and 1000 characters.",
      });
    }

    const existingTask = await Report.findOne({
      _id: req.params.id,
      assignedTo: req.user._id,
    });

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found or not assigned to you.",
      });
    }

    if (existingTask.status !== "In Progress") {
      return res.status(400).json({
        success: false,
        message: "You can only update tasks that are in progress.",
      });
    }

    uploadedImages = await uploadWorkImages(req.files);

    const task = await Report.findOneAndUpdate(
      {
        _id: req.params.id,
        assignedTo: req.user._id,
        status: "In Progress",
      },
      {
        $push: {
          workUpdates: {
            note,
            images: uploadedImages,
            createdBy: req.user._id,
          },
        },
      },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("workUpdates.createdBy", "fullName role");

    if (!task) {
      await cleanupImages(uploadedImages);

      return res.status(409).json({
        success: false,
        message: "Task status changed. Please refresh and try again.",
      });
    }

    return res.status(201).json({
      success: true,
      message: "Work update submitted successfully.",
      task,
    });
  } catch (error) {
    await cleanupImages(uploadedImages);

    console.error("Add work update error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to submit work update.",
    });
  }
};

// @desc Resolve a task with completion note and evidence image
// @route PATCH /api/worker/tasks/:id/resolve

export const resolveTask = async (req, res) => {
  let uploadedImages = [];

  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid task ID.",
      });
    }

    const note = req.body.note?.trim();

    if (!note || note.length < 5 || note.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Completion note must be between 5 and 1000 characters.",
      });
    }

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "At least one completion evidence image is required.",
      });
    }

    const existingTask = await Report.findOne({
      _id: req.params.id,
      assignedTo: req.user._id,
    });

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: "Task not found or not assigned to you.",
      });
    }

    if (existingTask.status !== "In Progress") {
      return res.status(400).json({
        success: false,
        message: "Only tasks in progress can be resolved.",
      });
    }

    uploadedImages = await uploadWorkImages(req.files);

    const task = await Report.findOneAndUpdate(
      {
        _id: req.params.id,
        assignedTo: req.user._id,
        status: "In Progress",
      },
      {
        $set: {
          status: "Resolved",
          resolution: {
            note,
            images: uploadedImages,
            completedBy: req.user._id,
            completedAt: new Date(),
          },
        },
        $push: {
          statusHistory: {
            status: "Resolved",
            note,
            changedBy: req.user._id,
          },
        },
      },
      {
        returnDocument: "after",
        runValidators: true,
      }
    )
      .populate("resolution.completedBy", "fullName role")
      .populate("statusHistory.changedBy", "fullName role")
      .populate("workUpdates.createdBy", "fullName role");

    if (!task) {
      await cleanupImages(uploadedImages);
      uploadedImages = [];

      return res.status(409).json({
        success: false,
        message: "Task status changed. Please refresh and try again.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Task resolved successfully.",
      task,
    });
  } catch (error) {
    await cleanupImages(uploadedImages);

    console.error("Resolve task error:", error.message);

    return res.status(500).json({
      success: false,
      message: "Failed to resolve task.",
    });
  }
};
