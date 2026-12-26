
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  MapPin,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  CheckCircle2,
  XCircle,
  UserRound,
  AlertCircle,
  Users,
  X,
  Image as ImageIcon,
  Filter,
  UserPlus,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

const STATUSES = [
  "Submitted",
  "Under Review",
  "Assigned",
  "In Progress",
  "Resolved",
  "Closed",
  "Rejected",
];

const CATEGORIES = [
  "Roads",
  "Water",
  "Electricity",
  "Waste",
  "Drainage",
  "Streetlights",
  "Other",
];

const PRIORITIES = ["Low", "Medium", "High", "Urgent"];

const statusStyles = {
  Submitted: "bg-blue-50 text-blue-700 ring-blue-600/20",
  "Under Review": "bg-amber-50 text-amber-700 ring-amber-600/20",
  Assigned: "bg-violet-50 text-violet-700 ring-violet-600/20",
  "In Progress": "bg-cyan-50 text-cyan-700 ring-cyan-600/20",
  Resolved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Closed: "bg-slate-100 text-slate-700 ring-slate-600/20",
  Rejected: "bg-red-50 text-red-700 ring-red-600/20",
};

const priorityStyles = {
  Low: "bg-slate-100 text-slate-600",
  Medium: "bg-blue-50 text-blue-700",
  High: "bg-orange-50 text-orange-700",
  Urgent: "bg-red-50 text-red-700",
};

const prioritySelectStyles = {
  Low: "border-slate-200 bg-slate-50 text-slate-700 focus:border-slate-400",
  Medium: "border-blue-200 bg-blue-50 text-blue-700 focus:border-blue-400",
  High: "border-orange-200 bg-orange-50 text-orange-700 focus:border-orange-400",
  Urgent: "border-red-200 bg-red-50 text-red-700 focus:border-red-400",
};

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const StatusBadge = ({ status }) => (
  <span
    className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
      statusStyles[status] || "bg-slate-100 text-slate-600"
    }`}
  >
    {status || "Unknown"}
  </span>
);

const PriorityBadge = ({ priority }) => (
  <span
    className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
      priorityStyles[priority] || "bg-slate-100 text-slate-600"
    }`}
  >
    {priority || "Not set"}
  </span>
);

const PrioritySelector = ({
  report,
  saving,
  onChange,
  compact = false,
}) => (
  <div className="flex min-w-[125px] items-center gap-2">
    <select
      aria-label={`Change priority for ${report.title}`}
      value={report.priority || "Medium"}
      disabled={saving}
      onChange={(event) => onChange(report, event.target.value)}
      className={`min-w-0 flex-1 cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-semibold outline-none transition focus:ring-2 focus:ring-emerald-100 disabled:cursor-wait disabled:opacity-60 ${
        prioritySelectStyles[report.priority] ||
        "border-slate-200 bg-white text-slate-700"
      } ${compact ? "w-full" : ""}`}
    >
      {PRIORITIES.map((item) => (
        <option key={item} value={item}>
          {item}
        </option>
      ))}
    </select>

    {saving && (
      <LoaderCircle
        size={16}
        className="shrink-0 animate-spin text-emerald-600"
      />
    )}
  </div>
);

const Modal = ({ title, onClose, children, size = "max-w-2xl" }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6">
    <div
      className={`flex max-h-[90vh] w-full ${size} flex-col overflow-hidden rounded-2xl bg-white shadow-2xl`}
    >
      <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
        <h2 className="text-lg font-bold text-slate-900">{title}</h2>

        <button
          onClick={onClose}
          className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>
      </div>

      <div className="overflow-y-auto p-5 sm:p-6">{children}</div>
    </div>
  </div>
);

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalReports: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [workers, setWorkers] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [category, setCategory] = useState("");
  const [priority, setPriority] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const [selectedReport, setSelectedReport] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [rejectingReport, setRejectingReport] = useState(null);
  const [rejectionReason, setRejectionReason] = useState("");

  const [assigningReport, setAssigningReport] = useState(null);
  const [selectedWorker, setSelectedWorker] = useState("");

  const [priorityLoading, setPriorityLoading] = useState({});
  const [priorityError, setPriorityError] = useState("");

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/reports", {
        params: {
          page,
          limit: 10,
          ...(search && { search }),
          ...(status && { status }),
          ...(category && { category }),
          ...(priority && { priority }),
        },
      });

      setReports(response.data.reports || []);
      setPagination(
        response.data.pagination || {
          currentPage: 1,
          totalPages: 1,
          totalReports: 0,
          hasNextPage: false,
          hasPreviousPage: false,
        }
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load reports."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status, category, priority]);

  const fetchWorkers = useCallback(async () => {
    try {
      const response = await api.get("/admin/reports/workers");
      setWorkers(response.data.workers || []);
    } catch (err) {
      console.error("Failed to load field workers:", err);
    }
  }, []);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  useEffect(() => {
    fetchWorkers();
  }, [fetchWorkers]);

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleFilterChange = (setter) => (event) => {
    setter(event.target.value);
    setPage(1);
  };

  // Update priority without refreshing the page.
  const handlePriorityChange = async (report, newPriority) => {
    const previousPriority = report.priority || "Medium";

    if (previousPriority === newPriority) return;

    setPriorityLoading((previous) => ({
      ...previous,
      [report._id]: true,
    }));

    setPriorityError("");
    setSuccessMessage("");

    // Optimistic update.
    setReports((previous) =>
      previous.map((item) =>
        item._id === report._id
          ? { ...item, priority: newPriority }
          : item
      )
    );

    setSelectedReport((previous) =>
      previous?._id === report._id
        ? { ...previous, priority: newPriority }
        : previous
    );

    try {
      const response = await api.patch(
        `/admin/reports/${report._id}/priority`,
        { priority: newPriority }
      );

      const updatedReport = response.data.report;

      setReports((previous) =>
        previous.map((item) =>
          item._id === report._id
            ? {
                ...item,
                ...updatedReport,
                priority: updatedReport?.priority || newPriority,
              }
            : item
        )
      );

      setSelectedReport((previous) =>
        previous?._id === report._id
          ? {
              ...previous,
              ...updatedReport,
              priority: updatedReport?.priority || newPriority,
            }
          : previous
      );

      setSuccessMessage(
        `Report priority updated to ${newPriority}.`
      );
    } catch (err) {
      // Restore previous priority if the request fails.
      setReports((previous) =>
        previous.map((item) =>
          item._id === report._id
            ? { ...item, priority: previousPriority }
            : item
        )
      );

      setSelectedReport((previous) =>
        previous?._id === report._id
          ? { ...previous, priority: previousPriority }
          : previous
      );

      setPriorityError(
        err.response?.data?.message ||
          "Failed to update report priority. Please try again."
      );
    } finally {
      setPriorityLoading((previous) => ({
        ...previous,
        [report._id]: false,
      }));
    }
  };

  const openDetails = async (reportId) => {
    try {
      setDetailsLoading(true);
      setActionError("");
      setSelectedReport(null);

      const response = await api.get(`/admin/reports/${reportId}`);
      setSelectedReport(response.data.report);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to load report details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleReview = async (report) => {
    try {
      setActionLoading(true);
      setActionError("");
      setSuccessMessage("");

      await api.patch(`/admin/reports/${report._id}/review`, {
        status: "Under Review",
      });

      setSuccessMessage("Report moved to Under Review successfully.");
      setSelectedReport(null);
      await fetchReports();
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to review report."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (event) => {
    event.preventDefault();

    if (rejectionReason.trim().length < 5) {
      setActionError("Please provide at least 5 characters.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");
      setSuccessMessage("");

      await api.patch(
        `/admin/reports/${rejectingReport._id}/review`,
        {
          status: "Rejected",
          rejectionReason: rejectionReason.trim(),
        }
      );

      setSuccessMessage("Report rejected successfully.");
      setRejectingReport(null);
      setRejectionReason("");
      setSelectedReport(null);
      await fetchReports();
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to reject report."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssign = async (event) => {
    event.preventDefault();

    if (!selectedWorker) {
      setActionError("Please select a field worker.");
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");
      setSuccessMessage("");

      await api.patch(
        `/admin/reports/${assigningReport._id}/assign`,
        { workerId: selectedWorker }
      );

      setSuccessMessage("Field worker assigned successfully.");
      setAssigningReport(null);
      setSelectedWorker("");
      setSelectedReport(null);
      await fetchReports();
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Failed to assign field worker."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const canReview = (report) =>
    ["Submitted", "Under Review"].includes(report.status);

  const canAssign = (report) =>
    report.status === "Under Review";

  const totalReports = pagination.totalReports || 0;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-700">
              <ShieldCheck size={17} />
              Administrator Workspace
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              Reports Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Review citizen reports, manage requests, and assign field workers.
            </p>
          </div>

          <button
            onClick={() => {
              setSuccessMessage("");
              setActionError("");
              setPriorityError("");
              fetchReports();
              fetchWorkers();
            }}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Reports
                </p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">
                  {totalReports}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ClipboardList size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Current Page
                </p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">
                  {pagination.currentPage || 1}
                  <span className="ml-1 text-lg font-semibold text-slate-400">
                    / {pagination.totalPages || 1}
                  </span>
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <ClipboardList size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Available Field Workers
                </p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">
                  {workers.length}
                </p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <Users size={23} />
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        {successMessage && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <CheckCircle2 size={19} />
            {successMessage}
            <button
              onClick={() => setSuccessMessage("")}
              className="ml-auto"
              aria-label="Dismiss success message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {priorityError && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={19} />
            <span>{priorityError}</span>
            <button
              onClick={() => setPriorityError("")}
              className="ml-auto"
              aria-label="Dismiss priority error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {actionError && !rejectingReport && !assigningReport && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={19} />
            <span>{actionError}</span>
            <button
              onClick={() => setActionError("")}
              className="ml-auto"
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Search and filters */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <Filter size={18} className="text-emerald-600" />
            <h2 className="font-bold text-slate-800">
              Search and Filters
            </h2>
          </div>

          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-3 lg:flex-row"
          >
            <div className="relative min-w-0 flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search report title or description..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Search
            </button>
          </form>

          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={status}
              onChange={handleFilterChange(setStatus)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-emerald-500"
            >
              <option value="">All Statuses</option>
              {STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={category}
              onChange={handleFilterChange(setCategory)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-emerald-500"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={priority}
              onChange={handleFilterChange(setPriority)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm text-slate-700 outline-none focus:border-emerald-500"
            >
              <option value="">All Priorities</option>
              {PRIORITIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          {(search || status || category || priority) && (
            <button
              onClick={() => {
                setSearchInput("");
                setSearch("");
                setStatus("");
                setCategory("");
                setPriority("");
                setPage(1);
              }}
              className="mt-3 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Clear all filters
            </button>
          )}
        </div>

        {/* Reports table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-slate-900">
                All Reports
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {totalReports} report{totalReports === 1 ? "" : "s"} found
              </p>
            </div>
            <span className="text-xs font-medium text-slate-400">
              Showing {reports.length} on this page
            </span>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <LoaderCircle
                size={34}
                className="animate-spin text-emerald-600"
              />
              <p className="mt-3 text-sm text-slate-500">
                Loading reports...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <AlertCircle size={35} className="text-red-500" />
              <p className="mt-3 font-semibold text-slate-800">
                Could not load reports
              </p>
              <p className="mt-1 text-sm text-slate-500">{error}</p>
              <button
                onClick={fetchReports}
                className="mt-4 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Try Again
              </button>
            </div>
          ) : reports.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <ClipboardList size={27} />
              </div>
              <h3 className="mt-4 font-bold text-slate-800">
                No reports found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[1050px] text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Report</th>
                      <th className="px-5 py-4 font-semibold">Resident</th>
                      <th className="px-5 py-4 font-semibold">Category</th>
                      <th className="px-5 py-4 font-semibold">Priority</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 font-semibold">Date</th>
                      <th className="px-5 py-4 text-right font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {reports.map((report) => (
                      <tr
                        key={report._id}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-4">
                          <p className="max-w-[230px] truncate text-sm font-bold text-slate-900">
                            {report.title}
                          </p>
                          <p className="mt-1 max-w-[230px] truncate text-xs text-slate-500">
                            {report.location?.address || "No location"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-slate-700">
                            {report.resident?.fullName || "Unknown"}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {report.resident?.email || ""}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {report.category}
                        </td>

                        <td className="px-5 py-4">
                          <PrioritySelector
                            report={report}
                            saving={Boolean(priorityLoading[report._id])}
                            onChange={handlePriorityChange}
                          />
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={report.status} />
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-500">
                          {formatDate(report.createdAt)}
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() => openDetails(report._id)}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            <Eye size={15} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile and tablet cards */}
              <div className="divide-y divide-slate-100 lg:hidden">
                {reports.map((report) => (
                  <div key={report._id} className="space-y-3 p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-900">
                          {report.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          {report.category} · {formatDate(report.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={report.status} />
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <UserRound size={14} />
                        {report.resident?.fullName || "Unknown resident"}
                      </span>
                    </div>

                    <div>
                      <p className="mb-2 text-xs font-semibold text-slate-500">
                        Update Priority
                      </p>
                      <PrioritySelector
                        compact
                        report={report}
                        saving={Boolean(priorityLoading[report._id])}
                        onChange={handlePriorityChange}
                      />
                    </div>

                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <MapPin size={14} className="shrink-0" />
                      <span className="truncate">
                        {report.location?.address || "No location"}
                      </span>
                    </p>

                    <button
                      onClick={() => openDetails(report._id)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Eye size={16} />
                      View Report
                    </button>
                  </div>
                ))}
              </div>

              {/* Pagination */}
              <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-slate-500">
                  Page {pagination.currentPage || 1} of{" "}
                  {pagination.totalPages || 1}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    disabled={!pagination.hasPreviousPage || loading}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft size={17} />
                    Previous
                  </button>

                  <button
                    disabled={!pagination.hasNextPage || loading}
                    onClick={() => setPage((current) => current + 1)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight size={17} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Report details modal */}
      {selectedReport && (
        <Modal
          title="Report Details"
          onClose={() => setSelectedReport(null)}
          size="max-w-3xl"
        >
          <div className="space-y-6">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={selectedReport.status} />
                <PriorityBadge priority={selectedReport.priority} />
              </div>

              <h3 className="mt-3 text-xl font-extrabold text-slate-900">
                {selectedReport.title}
              </h3>

              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                {selectedReport.description}
              </p>
            </div>

            {/* Priority management in details */}
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div className="mb-3">
                <h4 className="text-sm font-bold text-slate-800">
                  Manage Report Priority
                </h4>
                <p className="mt-1 text-xs text-slate-500">
                  Set the urgency level for this issue.
                </p>
              </div>

              <PrioritySelector
                report={selectedReport}
                saving={Boolean(priorityLoading[selectedReport._id])}
                onChange={handlePriorityChange}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Category
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {selectedReport.category}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Submitted
                </p>
                <p className="mt-1 flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <CalendarDays size={15} />
                  {formatDate(selectedReport.createdAt)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Resident
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {selectedReport.resident?.fullName || "Unknown"}
                </p>
                <p className="text-xs text-slate-500">
                  {selectedReport.resident?.email || ""}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Assigned Worker
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {selectedReport.assignedTo?.fullName || "Not assigned"}
                </p>
              </div>
            </div>

            <div>
              <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
                <MapPin size={17} className="text-emerald-600" />
                Report Location
              </h4>
              <p className="text-sm text-slate-600">
                {selectedReport.location?.address || "No address provided"}
              </p>
              {selectedReport.location?.latitude != null &&
                selectedReport.location?.longitude != null && (
                  <p className="mt-1 text-xs text-slate-400">
                    Coordinates: {selectedReport.location.latitude},{" "}
                    {selectedReport.location.longitude}
                  </p>
                )}
            </div>

            {selectedReport.images?.length > 0 && (
              <div>
                <h4 className="mb-3 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <ImageIcon size={17} className="text-emerald-600" />
                  Report Images ({selectedReport.images.length})
                </h4>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {selectedReport.images.map((image, index) => (
                    <a
                      key={image.publicId || index}
                      href={image.url}
                      target="_blank"
                      rel="noreferrer"
                      className="group overflow-hidden rounded-xl border border-slate-200"
                    >
                      <img
                        src={image.url}
                        alt={`Report ${index + 1}`}
                        className="h-32 w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}

            {selectedReport.rejectionReason && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                <p className="text-sm font-bold text-red-800">
                  Rejection Reason
                </p>
                <p className="mt-1 text-sm text-red-700">
                  {selectedReport.rejectionReason}
                </p>
              </div>
            )}

            {/* Status history */}
            <div>
              <h4 className="mb-4 flex items-center gap-2 text-sm font-bold text-slate-800">
                <Clock3 size={17} className="text-emerald-600" />
                Status History
              </h4>

              {selectedReport.statusHistory?.length > 0 ? (
                <div className="space-y-4">
                  {[...selectedReport.statusHistory]
                    .reverse()
                    .map((item, index) => (
                      <div
                        key={`${item._id || item.changedAt}-${index}`}
                        className="flex gap-3"
                      >
                        <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                          <CheckCircle2 size={16} />
                        </div>

                        <div className="min-w-0 flex-1 border-b border-slate-100 pb-3">
                          <p className="text-sm font-semibold text-slate-800">
                            {item.status}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {item.note || "Status updated"}
                          </p>
                          <p className="mt-1 text-xs text-slate-400">
                            {item.changedBy?.fullName || "System"} ·{" "}
                            {formatDate(item.changedAt)}
                          </p>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">
                  No status history available.
                </p>
              )}
            </div>

            {/* Admin actions */}
            {(canReview(selectedReport) || canAssign(selectedReport)) && (
              <div className="border-t border-slate-100 pt-5">
                <h4 className="mb-3 text-sm font-bold text-slate-800">
                  Administrative Actions
                </h4>

                <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  {canReview(selectedReport) && (
                    <button
                      disabled={actionLoading}
                      onClick={() => handleReview(selectedReport)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 size={17} />
                      Move to Under Review
                    </button>
                  )}

                  {canReview(selectedReport) && (
                    <button
                      disabled={actionLoading}
                      onClick={() => {
                        setRejectingReport(selectedReport);
                        setRejectionReason("");
                        setActionError("");
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                    >
                      <XCircle size={17} />
                      Reject Report
                    </button>
                  )}

                  {canAssign(selectedReport) && (
                    <button
                      onClick={() => {
                        setAssigningReport(selectedReport);
                        setSelectedWorker("");
                        setActionError("");
                      }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
                    >
                      <UserPlus size={17} />
                      Assign Field Worker
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* Details loading */}
      {detailsLoading && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40">
          <div className="flex items-center gap-3 rounded-xl bg-white px-6 py-4 shadow-xl">
            <LoaderCircle size={22} className="animate-spin text-emerald-600" />
            <span className="text-sm font-semibold text-slate-700">
              Loading report details...
            </span>
          </div>
        </div>
      )}

      {/* Reject modal */}
      {rejectingReport && (
        <Modal
          title="Reject Report"
          onClose={() => {
            setRejectingReport(null);
            setActionError("");
          }}
        >
          <form onSubmit={handleReject} className="space-y-4">
            <div className="rounded-xl bg-red-50 p-4">
              <p className="text-sm font-bold text-red-800">
                {rejectingReport.title}
              </p>
              <p className="mt-1 text-xs text-red-600">
                Explain why this report cannot be accepted.
              </p>
            </div>

            <div>
              <label
                htmlFor="rejectionReason"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Rejection Reason
              </label>
              <textarea
                id="rejectionReason"
                rows={5}
                minLength={5}
                maxLength={1000}
                required
                value={rejectionReason}
                onChange={(event) => setRejectionReason(event.target.value)}
                placeholder="Explain the reason for rejecting this report..."
                className="w-full resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-red-400 focus:ring-2 focus:ring-red-100"
              />
              <p className="mt-1 text-right text-xs text-slate-400">
                {rejectionReason.length}/1000 characters
              </p>
            </div>

            {actionError && (
              <p className="text-sm text-red-600">{actionError}</p>
            )}

            <button
              type="submit"
              disabled={actionLoading || rejectionReason.trim().length < 5}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {actionLoading ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <XCircle size={18} />
              )}
              Confirm Rejection
            </button>
          </form>
        </Modal>
      )}

      {/* Assign worker modal */}
      {assigningReport && (
        <Modal
          title="Assign Field Worker"
          onClose={() => {
            setAssigningReport(null);
            setActionError("");
          }}
        >
          <form onSubmit={handleAssign} className="space-y-4">
            <div className="rounded-xl bg-violet-50 p-4">
              <p className="text-sm font-bold text-violet-900">
                {assigningReport.title}
              </p>
              <p className="mt-1 text-xs text-violet-700">
                Select an active field worker to handle this report.
              </p>
            </div>

            <div>
              <label
                htmlFor="fieldWorker"
                className="mb-2 block text-sm font-semibold text-slate-700"
              >
                Select Field Worker
              </label>

              <select
                id="fieldWorker"
                required
                value={selectedWorker}
                onChange={(event) => setSelectedWorker(event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-100"
              >
                <option value="">Choose a field worker</option>
                {workers.map((worker) => (
                  <option key={worker._id} value={worker._id}>
                    {worker.fullName} — {worker.email}
                  </option>
                ))}
              </select>

              {workers.length === 0 && (
                <p className="mt-2 text-xs text-red-600">
                  No active field workers are currently available.
                </p>
              )}
            </div>

            {actionError && (
              <p className="text-sm text-red-600">{actionError}</p>
            )}

            <button
              type="submit"
              disabled={actionLoading || !selectedWorker || workers.length === 0}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 py-3 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {actionLoading ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <UserPlus size={18} />
              )}
              Assign Worker
            </button>
          </form>
        </Modal>
      )}
    </DashboardLayout>
  );
};

export default Reports;
