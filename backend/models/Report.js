
import mongoose from "mongoose";

const reportImageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: true,
    },
  },
  { _id: false }
);

const reportLocationSchema = new mongoose.Schema(
  {
    address: {
      type: String,
      trim: true,
      required: [true, "Location address is required"],
      maxlength: 300,
    },
    latitude: {
      type: Number,
      required: [true, "Latitude is required"],
      min: -90,
      max: 90,
    },
    longitude: {
      type: Number,
      required: [true, "Longitude is required"],
      min: -180,
      max: 180,
    },
  },
  { _id: false }
);

const statusHistorySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      required: true,
      enum: [
        "Submitted",
        "Under Review",
        "Assigned",
        "In Progress",
        "Resolved",
        "Closed",
        "Rejected",
      ],
    },
    note: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },
    changedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const workUpdateSchema = new mongoose.Schema({
  note: {
    type: String,
    required: true,
    trim: true,
    minlength: 5,
    maxlength: 1000,
  },
  images: {
    type: [reportImageSchema],
    default: [],
    validate: {
      validator: (images) => images.length <= 5,
      message: "A work update can contain a maximum of 5 images",
    },
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const resolutionSchema = new mongoose.Schema(
  {
    note: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 1000,
    },
    images: {
      type: [reportImageSchema],
      required: true,
      validate: {
        validator: (images) => images.length >= 1 && images.length <= 5,
        message: "Resolution requires between 1 and 5 evidence images",
      },
    },
    completedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
);

const reportSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Report title is required"],
      trim: true,
      minlength: 5,
      maxlength: 120,
    },

    description: {
      type: String,
      required: [true, "Report description is required"],
      trim: true,
      minlength: 20,
      maxlength: 2000,
    },

    category: {
      type: String,
      required: [true, "Report category is required"],
      enum: [
        "Roads",
        "Water",
        "Electricity",
        "Waste",
        "Drainage",
        "Streetlights",
        "Other",
      ],
    },

    location: {
      type: reportLocationSchema,
      required: true,
    },

    images: {
      type: [reportImageSchema],
      default: [],
      validate: {
        validator: (images) => images.length <= 5,
        message: "A report can contain a maximum of 5 images",
      },
    },

    resident: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },

    status: {
      type: String,
      enum: [
        "Submitted",
        "Under Review",
        "Assigned",
        "In Progress",
        "Resolved",
        "Closed",
        "Rejected",
      ],
      default: "Submitted",
      index: true,
    },

    priority: {
      type: String,
      enum: ["Low", "Medium", "High", "Urgent"],
      default: "Medium",
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    statusHistory: {
      type: [statusHistorySchema],
      default: [],
    },

    workUpdates: {
      type: [workUpdateSchema],
      default: [],
    },
    resolution: {
  type: resolutionSchema,
  default: null,
},
  },

  {
    timestamps: true,
  }
);

reportSchema.index({ resident: 1, createdAt: -1 });
reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ category: 1, status: 1 });
reportSchema.index({ assignedTo: 1, status: 1 });

const Report = mongoose.model("Report", reportSchema);

export default Report;
