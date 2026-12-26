
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock3,
  MapPin,
  AlertCircle,
  RefreshCw,
  UserRound,
  Image as ImageIcon,
  ClipboardList,
  ShieldCheck,
  Wrench,
  X,
  AlertTriangle,
  RotateCcw,
  LoaderCircle,
  Check,
  Info,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

const statusStyles = {
  Submitted: "bg-blue-50 text-blue-700 ring-blue-600/20",
  "Under Review": "bg-amber-50 text-amber-700 ring-amber-600/20",
  Assigned: "bg-violet-50 text-violet-700 ring-violet-600/20",
  "In Progress": "bg-indigo-50 text-indigo-700 ring-indigo-600/20",
  Resolved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Closed: "bg-slate-100 text-slate-700 ring-slate-600/20",
  Rejected: "bg-red-50 text-red-700 ring-red-600/20",
};

const priorityStyles = {
  Low: "text-slate-500 bg-slate-100",
  Medium: "text-blue-700 bg-blue-50",
  High: "text-orange-700 bg-orange-50",
  Urgent: "text-red-700 bg-red-50",
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getInitials = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const ReportDetails = () => {
  const { id } = useParams();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);

  // Custom confirmation modal
  const [actionModal, setActionModal] = useState(null);
  const [reopenReason, setReopenReason] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // In-app notification
  const [toast, setToast] = useState(null);

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(`/reports/${id}`);
      setReport(response.data.report);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load this report. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport]);

  // Automatically hide notifications
  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 4500);

    return () => clearTimeout(timer);
  }, [toast]);

  const statusClass = (status) =>
    statusStyles[status] ||
    "bg-slate-100 text-slate-600 ring-slate-500/20";

  const showToast = (type, message) => {
    setToast({ type, message });
  };

  const closeActionModal = () => {
    if (actionLoading) return;

    setActionModal(null);
    setReopenReason("");
  };

  const openActionModal = (action) => {
    setActionModal(action);
    setReopenReason("");
  };

  // Confirm resolution or reopen report
  const handleReportAction = async () => {
    if (!actionModal || actionLoading) return;

    if (
      actionModal === "reopen" &&
      reopenReason.trim().length < 5
    ) {
      showToast(
        "error",
        "Please provide a reason with at least 5 characters."
      );
      return;
    }

    try {
      setActionLoading(true);

      if (actionModal === "confirm") {
        await api.patch(`/reports/${id}/confirm-resolution`);

        setActionModal(null);
        showToast(
          "success",
          "Resolution confirmed successfully. Thank you for helping improve your community!"
        );
      } else {
        await api.patch(`/reports/${id}/reopen`, {
          reason: reopenReason.trim(),
        });

        setActionModal(null);
        setReopenReason("");

        showToast(
          "success",
          "Your report has been reopened successfully. The issue will be reviewed again."
        );
      }

      await fetchReport();
    } catch (requestError) {
      showToast(
        "error",
        requestError.response?.data?.message ||
          `Unable to ${
            actionModal === "confirm"
              ? "confirm resolution"
              : "reopen report"
          }. Please try again.`
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-7xl animate-pulse space-y-6 pb-10">
          <div className="h-8 w-48 rounded-lg bg-slate-200" />
          <div className="h-48 rounded-2xl bg-slate-200" />
          <div className="h-64 rounded-2xl bg-slate-200" />
          <div className="h-48 rounded-2xl bg-slate-200" />
        </div>
      </DashboardLayout>
    );
  }

  if (error || !report) {
    return (
      <DashboardLayout>
        <div className="mx-auto max-w-3xl py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <AlertCircle size={30} />
          </div>

          <h2 className="mt-5 text-xl font-bold text-slate-900">
            Unable to open report
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            {error || "The requested report could not be found."}
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={fetchReport}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
            >
              <RefreshCw size={16} />
              Try again
            </button>

            <Link
              to="/resident/reports"
              className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to reports
            </Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const resolution = report.resolution;

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-7xl space-y-6 pb-12">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              to="/resident/reports"
              className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-emerald-700"
            >
              <ArrowLeft size={16} />
              Back to My Reports
            </Link>

            <h1 className="mt-4 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Report Details
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Track updates and follow the progress of your report.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchReport}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Main report overview */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600">
                {report.category}
              </span>

              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${statusClass(report.status)}`}
              >
                {report.status}
              </span>

              <span
                className={`rounded-full px-3 py-1.5 text-xs font-semibold ${priorityStyles[report.priority] || priorityStyles.Medium}`}
              >
                {report.priority} Priority
              </span>
            </div>

            <h2 className="mt-5 break-words text-xl font-bold text-slate-900 sm:text-2xl">
              {report.title}
            </h2>

            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {report.description}
            </p>

            <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-5 text-sm text-slate-500 sm:flex-row sm:flex-wrap sm:gap-6">
              <span className="inline-flex items-center gap-2">
                <CalendarDays size={16} />
                Submitted {formatDate(report.createdAt)}
              </span>

              <span className="inline-flex items-center gap-2">
                <MapPin size={16} />
                {report.location?.address}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 bg-slate-50/70 p-5 sm:grid-cols-2 sm:p-6">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Current status
              </p>
              <p className="mt-1 font-bold text-slate-900">
                {report.status}
              </p>
            </div>

            <div>
              <p className="text-xs font-medium text-slate-500">
                Assigned field worker
              </p>
              <p className="mt-1 font-bold text-slate-900">
                {report.assignedTo?.fullName || "Not assigned yet"}
              </p>
            </div>
          </div>
        </section>

        {/* Rejection notice */}
        {report.status === "Rejected" && report.rejectionReason && (
          <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 shrink-0 text-red-600" />
              <div>
                <h3 className="font-bold text-red-800">
                  Report rejected
                </h3>
                <p className="mt-1 text-sm leading-6 text-red-700">
                  {report.rejectionReason}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Submitted images */}
        {report.images?.length > 0 && (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ImageIcon size={20} />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">
                  Submitted Images
                </h2>
                <p className="text-xs text-slate-500">
                  Photos attached to your report.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {report.images.map((image, index) => (
                <button
                  key={image.publicId || index}
                  type="button"
                  onClick={() => setSelectedImage(image.url)}
                  className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100"
                >
                  <img
                    src={image.url}
                    alt={`Report evidence ${index + 1}`}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100">
                    View image
                  </span>
                </button>
              ))}
            </div>
          </section>
        )}

        {/* Location */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <MapPin size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                Report Location
              </h2>
              <p className="text-xs text-slate-500">
                Location submitted with this report.
              </p>
            </div>
          </div>

          <p className="text-sm font-medium text-slate-800">
            {report.location?.address || "No address available"}
          </p>

          {Number.isFinite(report.location?.latitude) &&
            Number.isFinite(report.location?.longitude) && (
              <a
                href={`https://www.openstreetmap.org/?mlat=${report.location.latitude}&mlon=${report.location.longitude}#map=17/${report.location.latitude}/${report.location.longitude}`}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
              >
                Open location on map
                <MapPin size={15} />
              </a>
            )}
        </section>

        {/* Assigned worker */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <UserRound size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                Assigned Field Worker
              </h2>
              <p className="text-xs text-slate-500">
                The person responsible for handling your report.
              </p>
            </div>
          </div>

          {report.assignedTo ? (
            <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-violet-100 text-sm font-bold text-violet-700">
                {getInitials(report.assignedTo.fullName)}
              </div>
              <div>
                <p className="font-bold text-slate-900">
                  {report.assignedTo.fullName}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Field Worker
                </p>
              </div>
              <ShieldCheck className="ml-auto text-emerald-600" size={22} />
            </div>
          ) : (
            <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
              Your report has not been assigned to a field worker yet.
            </div>
          )}
        </section>

        {/* Work updates */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
              <Wrench size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                Work Updates
              </h2>
              <p className="text-xs text-slate-500">
                Progress notes and evidence from the field worker.
              </p>
            </div>
          </div>

          {report.workUpdates?.length > 0 ? (
            <div className="space-y-5">
              {report.workUpdates.map((update, index) => (
                <article
                  key={update._id || index}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-bold text-slate-900">
                      {update.createdBy?.fullName || "Field worker"}
                    </p>
                    <span className="text-xs text-slate-500">
                      {formatDate(update.createdAt)}
                    </span>
                  </div>

                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {update.note}
                  </p>

                  {update.images?.length > 0 && (
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                      {update.images.map((image, index) => (
                        <button
                          key={image.publicId || index}
                          type="button"
                          onClick={() => setSelectedImage(image.url)}
                          className="aspect-[4/3] overflow-hidden rounded-lg bg-slate-200"
                        >
                          <img
                            src={image.url}
                            alt={`Work evidence ${index + 1}`}
                            className="h-full w-full object-cover transition hover:scale-105"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-xl bg-slate-50 p-5 text-center">
              <Wrench className="mx-auto text-slate-400" size={25} />
              <p className="mt-3 text-sm font-semibold text-slate-700">
                No work updates yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Updates from the assigned field worker will appear here.
              </p>
            </div>
          )}
        </section>

        {/* Resolution details */}
        {resolution && (
          <section className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm">
            <div className="border-b border-emerald-100 bg-emerald-50/70 p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <CheckCircle2 size={23} />
                </div>

                <div>
                  <h2 className="font-bold text-emerald-900">
                    Resolution Details
                  </h2>
                  <p className="text-xs text-emerald-700">
                    Final report completion and evidence.
                  </p>
                </div>

                <span className="ml-auto rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                  Resolved
                </span>
              </div>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Resolution note
                </p>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-700">
                  {resolution.note}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                    <UserRound size={19} />
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">
                      Completed by
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {resolution.completedBy?.fullName || "Field Worker"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <CalendarDays size={19} />
                  </div>

                  <div>
                    <p className="text-xs text-slate-500">
                      Completion date
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-900">
                      {formatDate(resolution.completedAt)}
                    </p>
                  </div>
                </div>
              </div>

              {resolution.images?.length > 0 && (
                <div className="border-t border-slate-100 pt-5">
                  <div className="mb-4 flex items-center gap-2">
                    <ImageIcon size={18} className="text-emerald-600" />
                    <h3 className="text-sm font-bold text-slate-900">
                      Resolution Evidence
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {resolution.images.map((image, index) => (
                      <button
                        key={image.publicId || index}
                        type="button"
                        onClick={() => setSelectedImage(image.url)}
                        className="group relative aspect-[4/3] overflow-hidden rounded-xl bg-slate-100"
                      >
                        <img
                          src={image.url}
                          alt={`Resolution evidence ${index + 1}`}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />

                        <span className="absolute inset-0 flex items-center justify-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100">
                          View image
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Status timeline */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Clock3 size={20} />
            </div>
            <div>
              <h2 className="font-bold text-slate-900">
                Report Activity
              </h2>
              <p className="text-xs text-slate-500">
                A complete history of your report.
              </p>
            </div>
          </div>

          {report.statusHistory?.length > 0 ? (
            <div className="relative space-y-6">
              {report.statusHistory.map((history, index) => (
                <div
                  key={`${history._id || history.changedAt}-${index}`}
                  className="relative flex gap-4"
                >
                  <div className="relative flex flex-col items-center">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 ring-4 ring-white">
                      {index === report.statusHistory.length - 1 ? (
                        <CheckCircle2 size={18} />
                      ) : (
                        <ClipboardList size={17} />
                      )}
                    </div>

                    {index !== report.statusHistory.length - 1 && (
                      <div className="absolute top-10 h-full w-px bg-slate-200" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1 pb-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${statusClass(history.status)}`}
                      >
                        {history.status}
                      </span>

                      <span className="text-xs text-slate-400">
                        {formatDate(history.changedAt)}
                      </span>
                    </div>

                    <p className="mt-2 text-sm leading-6 text-slate-700">
                      {history.note || "Report status updated."}
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                      Updated by{" "}
                      {history.changedBy?.fullName || "System"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500">
              No activity history is available.
            </p>
          )}
        </section>

        {/* Resident actions */}
        {report.status === "Resolved" && (
          <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 shrink-0 text-emerald-600"
                size={22}
              />

              <div className="min-w-0 flex-1">
                <h2 className="font-bold text-emerald-900">
                  Has this issue been fixed?
                </h2>

                <p className="mt-1 text-sm leading-6 text-emerald-800">
                  Your report has been marked as resolved. Confirm the
                  resolution if the problem is fixed, or reopen it if the
                  issue remains.
                </p>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => openActionModal("confirm")}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <CheckCircle2 size={17} />
                    Confirm Resolution
                  </button>

                  <button
                    type="button"
                    onClick={() => openActionModal("reopen")}
                    className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-white px-5 py-3 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
                  >
                    <RotateCcw size={17} />
                    Reopen Report
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Toast notification */}
      {toast && (
        <div className="fixed right-4 top-5 z-[200] w-[calc(100%-2rem)] max-w-md animate-in slide-in-from-top-3 duration-300">
          <div
            className={`flex items-start gap-3 rounded-2xl border bg-white p-4 shadow-xl ${
              toast.type === "success"
                ? "border-emerald-200"
                : "border-red-200"
            }`}
            role="status"
            aria-live="polite"
          >
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                toast.type === "success"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {toast.type === "success" ? (
                <CheckCircle2 size={21} />
              ) : (
                <AlertCircle size={21} />
              )}
            </div>

            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-sm font-bold text-slate-900">
                {toast.type === "success" ? "Success" : "Something went wrong"}
              </p>
              <p className="mt-1 text-sm leading-5 text-slate-600">
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setToast(null)}
              className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Dismiss notification"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      {/* Custom action confirmation modal */}
      {actionModal && (
        <div
          className="fixed inset-0 z-[150] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeActionModal();
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-action-title"
            className="my-auto w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    actionModal === "confirm"
                      ? "bg-emerald-100 text-emerald-700"
                      : "bg-orange-100 text-orange-700"
                  }`}
                >
                  {actionModal === "confirm" ? (
                    <CheckCircle2 size={21} />
                  ) : (
                    <RotateCcw size={21} />
                  )}
                </div>

                <div>
                  <h2
                    id="report-action-title"
                    className="font-bold text-slate-900"
                  >
                    {actionModal === "confirm"
                      ? "Confirm Resolution"
                      : "Reopen Report"}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {actionModal === "confirm"
                      ? "Verify that the issue is fixed."
                      : "Tell us why the issue remains."}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeActionModal}
                disabled={actionLoading}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="space-y-4 p-5 sm:p-6">
              {actionModal === "confirm" ? (
                <>
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                    <div className="flex items-start gap-3">
                      <Info
                        size={19}
                        className="mt-0.5 shrink-0 text-emerald-700"
                      />
                      <div>
                        <p className="text-sm font-semibold text-emerald-900">
                          Is the issue completely fixed?
                        </p>
                        <p className="mt-1 text-sm leading-6 text-emerald-800">
                          By confirming, you acknowledge that the reported
                          issue has been resolved. Your report will be
                          marked as Closed.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-3">
                    <p className="text-xs font-medium text-slate-500">
                      Report
                    </p>
                    <p className="mt-1 break-words text-sm font-bold text-slate-900">
                      {report.title}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="rounded-xl border border-orange-100 bg-orange-50 p-4">
                    <div className="flex items-start gap-3">
                      <AlertTriangle
                        size={19}
                        className="mt-0.5 shrink-0 text-orange-700"
                      />
                      <p className="text-sm leading-6 text-orange-800">
                        Reopening this report will return it to the
                        In Progress status so the issue can be addressed
                        again.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reopen-reason"
                      className="mb-2 block text-sm font-semibold text-slate-800"
                    >
                      Why does this issue need to be reopened?
                      <span className="ml-1 text-red-500">*</span>
                    </label>

                    <textarea
                      id="reopen-reason"
                      rows={4}
                      maxLength={500}
                      value={reopenReason}
                      onChange={(event) =>
                        setReopenReason(event.target.value)
                      }
                      placeholder="Explain why the reported issue has not been fully resolved..."
                      disabled={actionLoading}
                      className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 disabled:bg-slate-50"
                    />

                    <div className="mt-2 flex items-center justify-between gap-2">
                      <p
                        className={`text-xs ${
                          reopenReason.trim().length > 0 &&
                          reopenReason.trim().length < 5
                            ? "text-red-600"
                            : "text-slate-400"
                        }`}
                      >
                        {reopenReason.trim().length < 5
                          ? "At least 5 characters required."
                          : "Your reason is ready to submit."}
                      </p>

                      <span className="text-xs text-slate-400">
                        {reopenReason.length}/500
                      </span>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
              <button
                type="button"
                onClick={closeActionModal}
                disabled={actionLoading}
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleReportAction}
                disabled={
                  actionLoading ||
                  (actionModal === "reopen" &&
                    reopenReason.trim().length < 5)
                }
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  actionModal === "confirm"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-orange-600 hover:bg-orange-700"
                }`}
              >
                {actionLoading ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Processing...
                  </>
                ) : actionModal === "confirm" ? (
                  <>
                    <Check size={17} />
                    Yes, Confirm
                  </>
                ) : (
                  <>
                    <RotateCcw size={17} />
                    Reopen Report
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image preview */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="absolute right-4 top-4 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
            aria-label="Close image preview"
          >
            <X size={22} />
          </button>

          <img
            src={selectedImage}
            alt="Expanded report evidence"
            className="max-h-[85vh] max-w-full rounded-xl object-contain"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </DashboardLayout>
  );
};

export default ReportDetails;
