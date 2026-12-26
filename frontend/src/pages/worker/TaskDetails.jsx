
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  MapPin,
  CalendarDays,
  UserRound,
  Phone,
  Mail,
  Clock3,
  CheckCircle2,
  PlayCircle,
  Camera,
  Upload,
  RefreshCw,
  AlertCircle,
  ClipboardList,
  Image as ImageIcon,
  X,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

const statusStyles = {
  Assigned: "bg-blue-50 text-blue-700",
  "In Progress": "bg-amber-50 text-amber-700",
  Resolved: "bg-emerald-50 text-emerald-700",
  Closed: "bg-slate-100 text-slate-700",
};

const priorityStyles = {
  Low: "bg-slate-100 text-slate-600",
  Medium: "bg-blue-50 text-blue-700",
  High: "bg-orange-50 text-orange-700",
  Urgent: "bg-red-50 text-red-700",
};

const formatDate = (date) => {
  if (!date) return "Unavailable";

  return new Date(date).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

const TaskDetails = () => {
  const { id } = useParams();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");

  const [updateNote, setUpdateNote] = useState("");
  const [updateImages, setUpdateImages] = useState([]);
  const [resolveNote, setResolveNote] = useState("");
  const [evidenceImages, setEvidenceImages] = useState([]);

  const [actionLoading, setActionLoading] = useState(false);

  const fetchTask = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/worker/tasks/${id}`);

      setTask(response.data.task || response.data.report);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load task details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTask();
  }, [fetchTask]);

  const handleStartTask = async () => {
    try {
      setActionLoading(true);
      setActionError("");
      setSuccess("");

      await api.patch(`/worker/tasks/${id}/start`);

      setSuccess("Task started successfully.");
      await fetchTask();
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Unable to start this task."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleAddUpdate = async (event) => {
    event.preventDefault();

    if (updateNote.trim().length < 5) {
      setActionError("Please enter at least 5 characters for your update.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");
      setSuccess("");

      const formData = new FormData();
      formData.append("note", updateNote.trim());

      updateImages.forEach((image) => {
        formData.append("images", image);
      });

      await api.post(`/worker/tasks/${id}/updates`, formData);

      setUpdateNote("");
      setUpdateImages([]);
      setSuccess("Work update added successfully.");

      await fetchTask();
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Unable to add work update."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleResolveTask = async (event) => {
    event.preventDefault();

    if (resolveNote.trim().length < 5) {
      setActionError(
        "Please provide a completion note of at least 5 characters."
      );
      return;
    }

    if (evidenceImages.length === 0) {
      setActionError(
        "Please upload at least one completion evidence image."
      );
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");
      setSuccess("");

      const formData = new FormData();
      formData.append("note", resolveNote.trim());

      evidenceImages.forEach((image) => {
        formData.append("images", image);
      });

      await api.patch(`/worker/tasks/${id}/resolve`, formData);

      setResolveNote("");
      setEvidenceImages([]);
      setSuccess("Task successfully marked as resolved.");

      await fetchTask();
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Unable to resolve this task."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleImageSelection = (event, setter) => {
    const files = Array.from(event.target.files || []);

    if (files.some((file) => !file.type.startsWith("image/"))) {
      setActionError("Please select image files only.");
      event.target.value = "";
      return;
    }

    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      setActionError("Each image must be 5 MB or smaller.");
      event.target.value = "";
      return;
    }

    if (files.length > 5) {
      setActionError("You can upload a maximum of 5 images.");
      event.target.value = "";
      return;
    }

    setActionError("");
    setter(files);
    event.target.value = "";
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-5">
          <div className="h-8 w-48 animate-pulse rounded bg-slate-200" />
          <div className="h-64 animate-pulse rounded-2xl bg-white" />
          <div className="h-48 animate-pulse rounded-2xl bg-white" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !task) {
    return (
      <DashboardLayout>
        <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
          <AlertCircle size={32} className="mx-auto text-red-500" />

          <h2 className="mt-3 font-bold text-red-800">
            Unable to open task
          </h2>

          <p className="mt-2 text-sm text-red-600">
            {error || "Task not found."}
          </p>

          <div className="mt-5 flex justify-center gap-3">
            <button
              onClick={fetchTask}
              className="rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Try Again
            </button>

            <Link
              to="/worker/tasks"
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700"
            >
              Back to Tasks
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const resident = task.resident || {};
  const location = task.location || {};
  const resolution = task.resolution;

  const isAssigned = task.status === "Assigned";
  const isInProgress = task.status === "In Progress";

  const hasCoordinates =
    typeof location.latitude === "number" &&
    typeof location.longitude === "number";

  const mapUrl = hasCoordinates
    ? `https://www.openstreetmap.org/?mlat=${location.latitude}&mlon=${location.longitude}#map=17/${location.latitude}/${location.longitude}`
    : null;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <Link
            to="/worker/tasks"
            className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
          >
            <ArrowLeft size={17} />
            Back to My Tasks
          </Link>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                <ClipboardList size={17} />
                Field Operations
              </p>

              <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                Task Details
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Review the report and manage your assigned work.
              </p>
            </div>

            <button
              onClick={fetchTask}
              disabled={loading || actionLoading}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>

        {/* Feedback */}
        {actionError && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="shrink-0" />
            {actionError}

            <button
              onClick={() => setActionError("")}
              className="ml-auto"
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
            <CheckCircle2 size={19} />
            {success}
          </div>
        )}

        {/* Report information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                statusStyles[task.status] || "bg-slate-100 text-slate-600"
              }`}
            >
              {task.status}
            </span>

            <span
              className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                priorityStyles[task.priority] || "bg-slate-100 text-slate-600"
              }`}
            >
              {task.priority || "Normal"} Priority
            </span>

            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
              {task.category}
            </span>
          </div>

          <h2 className="mt-5 text-2xl font-extrabold text-slate-900">
            {task.title}
          </h2>

          <p className="mt-4 whitespace-pre-wrap text-sm leading-7 text-slate-600">
            {task.description}
          </p>

          <div className="mt-6 grid gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <MapPin size={19} className="mt-0.5 text-emerald-600" />

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Issue Location
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {location.address || "Address unavailable"}
                </p>

                {mapUrl && (
                  <a
                    href={mapUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block text-xs font-bold text-emerald-700 hover:underline"
                  >
                    Open in OpenStreetMap
                  </a>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <CalendarDays size={19} className="mt-0.5 text-emerald-600" />

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Report Submitted
                </p>

                <p className="mt-1 text-sm font-semibold text-slate-700">
                  {formatDate(task.createdAt)}
                </p>
              </div>
            </div>
          </div>

          {/* Report images */}
          {task.images?.length > 0 && (
            <div className="mt-7 border-t border-slate-100 pt-5">
              <h3 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-800">
                <ImageIcon size={18} />
                Report Images
              </h3>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {task.images.map((image, index) => (
                  <a
                    key={image.publicId || image.url || index}
                    href={image.url}
                    target="_blank"
                    rel="noreferrer"
                    className="overflow-hidden rounded-xl border border-slate-200"
                  >
                    <img
                      src={image.url}
                      alt={`Report ${index + 1}`}
                      className="h-36 w-full object-cover transition hover:scale-105"
                    />
                  </a>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* Resident information */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-slate-900">
            <UserRound size={20} className="text-emerald-600" />
            Resident Information
          </h2>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-slate-400">
                Full Name
              </p>

              <p className="mt-1 font-semibold text-slate-800">
                {resident.fullName || "Unavailable"}
              </p>
            </div>

            <div className="flex items-start gap-2">
              <Mail size={17} className="mt-0.5 text-slate-400" />

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Email
                </p>

                {resident.email ? (
                  <a
                    href={`mailto:${resident.email}`}
                    className="mt-1 block text-sm font-semibold text-emerald-700 hover:underline"
                  >
                    {resident.email}
                  </a>
                ) : (
                  <p className="mt-1 text-sm text-slate-500">
                    Unavailable
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-2">
              <Phone size={17} className="mt-0.5 text-slate-400" />

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Phone
                </p>

                {resident.phone ? (
                  <a
                    href={`tel:${resident.phone}`}
                    className="mt-1 block text-sm font-semibold text-emerald-700 hover:underline"
                  >
                    {resident.phone}
                  </a>
                ) : (
                  <p className="mt-1 text-sm text-slate-500">
                    Unavailable
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Task actions */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Task Management
          </h2>

          {isAssigned && (
            <div className="mt-5 rounded-xl border border-blue-100 bg-blue-50 p-5">
              <div className="flex items-start gap-3">
                <PlayCircle size={23} className="text-blue-600" />

                <div className="flex-1">
                  <h3 className="font-bold text-blue-900">
                    Ready to start?
                  </h3>

                  <p className="mt-1 text-sm text-blue-700">
                    Start this task when you begin working on the reported issue.
                  </p>

                  <button
                    onClick={handleStartTask}
                    disabled={actionLoading}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
                  >
                    <PlayCircle size={18} />
                    {actionLoading ? "Starting..." : "Start Task"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {isInProgress && (
            <div className="mt-5 space-y-6">
              {/* Add progress update */}
              <form
                onSubmit={handleAddUpdate}
                className="rounded-xl border border-slate-200 p-5"
              >
                <h3 className="font-bold text-slate-800">
                  Add Work Update
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Record your progress and optionally attach photos.
                </p>

                <textarea
                  value={updateNote}
                  onChange={(event) => setUpdateNote(event.target.value)}
                  rows={4}
                  minLength={5}
                  maxLength={1000}
                  required
                  placeholder="Describe the work completed so far..."
                  className="mt-4 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />

                <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-sm font-semibold text-slate-600 transition hover:border-emerald-400 hover:bg-emerald-50">
                  <Camera size={19} />
                  Attach Progress Photos (Optional)

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="hidden"
                    onChange={(event) =>
                      handleImageSelection(event, setUpdateImages)
                    }
                  />
                </label>

                {updateImages.length > 0 && (
                  <p className="mt-2 text-xs text-emerald-700">
                    {updateImages.length} image(s) selected
                  </p>
                )}

                <button
                  type="submit"
                  disabled={actionLoading}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Upload size={17} />
                  {actionLoading ? "Saving..." : "Save Work Update"}
                </button>
              </form>

              {/* Resolve task */}
              <form
                onSubmit={handleResolveTask}
                className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5"
              >
                <h3 className="font-bold text-slate-900">
                  Complete This Task
                </h3>

                <p className="mt-1 text-sm text-slate-600">
                  Provide a completion note and upload at least one photo showing the completed work.
                </p>

                <textarea
                  value={resolveNote}
                  onChange={(event) => setResolveNote(event.target.value)}
                  rows={4}
                  minLength={5}
                  maxLength={1000}
                  required
                  placeholder="Describe the completed work..."
                  className="mt-4 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />

                <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-300 bg-white p-4 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50">
                  <Camera size={19} />
                  Upload Completion Evidence *

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    className="hidden"
                    onChange={(event) =>
                      handleImageSelection(event, setEvidenceImages)
                    }
                  />
                </label>

                {evidenceImages.length > 0 && (
                  <p className="mt-2 text-xs font-semibold text-emerald-700">
                    {evidenceImages.length} evidence image(s) selected
                  </p>
                )}

                <button
                  type="submit"
                  disabled={actionLoading}
                  className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                >
                  <CheckCircle2 size={18} />
                  {actionLoading ? "Resolving..." : "Mark as Resolved"}
                </button>
              </form>
            </div>
          )}

          {!isAssigned && !isInProgress && (
            <div className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
              This task is currently <strong>{task.status}</strong>. No further worker actions are available.
            </div>
          )}
        </section>

        {/* Work updates */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-slate-900">
            <Clock3 size={20} className="text-emerald-600" />
            Work Updates
          </h2>

          {!task.workUpdates?.length ? (
            <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
              No work updates have been recorded yet.
            </p>
          ) : (
            <div className="space-y-5">
              {task.workUpdates.map((update, index) => (
                <div
                  key={update._id || index}
                  className="border-l-2 border-emerald-200 pl-4"
                >
                  <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                    {update.note}
                  </p>

                  <p className="mt-2 text-xs text-slate-400">
                    {update.createdBy?.fullName || "Field Worker"} ·{" "}
                    {formatDate(update.createdAt)}
                  </p>

                  {update.images?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-3">
                      {update.images.map((image, imageIndex) => (
                        <a
                          key={image.publicId || image.url || imageIndex}
                          href={image.url}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img
                            src={image.url}
                            alt="Work evidence"
                            className="h-24 w-24 rounded-xl border border-slate-200 object-cover"
                          />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Resolution details */}
        <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-slate-900">
            <CheckCircle2 size={20} className="text-emerald-600" />
            Resolution Details
          </h2>

          {resolution ? (
            <div className="space-y-5">
              <div className="rounded-xl bg-emerald-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-800">
                  <CheckCircle2 size={18} />
                  Task Successfully Resolved
                </div>

                <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                  {resolution.note}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Completed By
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {resolution.completedBy?.fullName || "Field Worker"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-medium text-slate-400">
                    Completion Date
                  </p>

                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {formatDate(resolution.completedAt)}
                  </p>
                </div>
              </div>

              {resolution.images?.length > 0 && (
                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                    <Camera size={17} />
                    Completion Evidence
                  </h3>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                    {resolution.images.map((image, index) => (
                      <a
                        key={image.publicId || image.url || index}
                        href={image.url}
                        target="_blank"
                        rel="noreferrer"
                        className="overflow-hidden rounded-xl border border-slate-200"
                      >
                        <img
                          src={image.url}
                          alt={`Completion evidence ${index + 1}`}
                          className="h-36 w-full object-cover transition hover:scale-105"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <p className="rounded-xl bg-slate-50 p-5 text-center text-sm text-slate-500">
              This task has not been resolved yet.
            </p>
          )}
        </section>

        {/* Status history */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-5 text-lg font-bold text-slate-900">
            Status History
          </h2>

          {!task.statusHistory?.length ? (
            <p className="text-sm text-slate-500">
              No status history available.
            </p>
          ) : (
            <div className="space-y-5">
              {task.statusHistory.map((entry, index) => (
                <div
                  key={entry._id || index}
                  className="flex gap-3"
                >
                  <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <CheckCircle2 size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-800">
                      {entry.status}
                    </p>

                    {entry.note && (
                      <p className="mt-1 text-sm text-slate-600">
                        {entry.note}
                      </p>
                    )}

                    <p className="mt-1 text-xs text-slate-400">
                      {entry.changedBy?.fullName || "System"} ·{" "}
                      {formatDate(entry.changedAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
};

export default TaskDetails;
