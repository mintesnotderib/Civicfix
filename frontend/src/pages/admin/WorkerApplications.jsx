
import { useCallback, useEffect, useState } from "react";
import {
  Users,
  RefreshCw,
  Search,
  CheckCircle2,
  XCircle,
  Clock3,
  Mail,
  Phone,
  CalendarDays,
  UserRound,
  ShieldCheck,
  ClipboardCheck,
  AlertCircle,
  LoaderCircle,
  X,
  Eye,
  MessageSquare,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

const formatDate = (date) => {
  if (!date) return "Not available";

  return new Date(date).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const Modal = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6">
    <div className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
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

const StatusBadge = () => (
  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700 ring-1 ring-inset ring-amber-600/20">
    <Clock3 size={13} />
    Pending Review
  </span>
);

const WorkerApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");

  const [selectedApplication, setSelectedApplication] = useState(null);
  const [reviewAction, setReviewAction] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");
  const [actionError, setActionError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        "/worker-applications/admin/pending"
      );

      setApplications(response.data.applications || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load worker applications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const filteredApplications = applications.filter((application) => {
    const query = search.toLowerCase();

    return (
      application.fullName?.toLowerCase().includes(query) ||
      application.email?.toLowerCase().includes(query) ||
      application.phone?.toLowerCase().includes(query) ||
      application.workerApplication?.message?.toLowerCase().includes(query)
    );
  });

  const openReviewModal = (application, action) => {
    setSelectedApplication(application);
    setReviewAction(action);
    setRejectionReason("");
    setActionError("");
  };

  const closeReviewModal = () => {
    if (actionLoading) return;

    setSelectedApplication(null);
    setReviewAction("");
    setRejectionReason("");
    setActionError("");
  };

  const handleReview = async (event) => {
    event.preventDefault();

    if (!selectedApplication || !reviewAction) return;

    if (
      reviewAction === "reject" &&
      (rejectionReason.trim().length < 5 ||
        rejectionReason.trim().length > 500)
    ) {
      setActionError(
        "The rejection reason must be between 5 and 500 characters."
      );
      return;
    }

    try {
      setActionLoading(true);
      setActionError("");
      setSuccessMessage("");

      const payload =
        reviewAction === "approve"
          ? { action: "approve" }
          : {
              action: "reject",
              rejectionReason: rejectionReason.trim(),
            };

      await api.patch(
        `/worker-applications/${selectedApplication._id}/review`,
        payload
      );

      setApplications((previous) =>
        previous.filter(
          (application) =>
            application._id !== selectedApplication._id
        )
      );

      setSuccessMessage(
        reviewAction === "approve"
          ? `${selectedApplication.fullName}'s application was approved. Their account is now a field worker.`
          : `${selectedApplication.fullName}'s application was rejected.`
      );

      setSelectedApplication(null);
      setReviewAction("");
      setRejectionReason("");
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          "Failed to process the application. Please try again."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setSearch(searchInput.trim());
  };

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
              Worker Applications
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Review applications from residents who want to become field workers.
            </p>
          </div>

          <button
            onClick={() => {
              setSuccessMessage("");
              fetchApplications();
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Pending Applications
                </p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">
                  {applications.length}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Waiting for administrator review
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <ClipboardCheck size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Matching Applications
                </p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">
                  {filteredApplications.length}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Based on your current search
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Users size={23} />
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        {successMessage && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <span>{successMessage}</span>
            <button
              onClick={() => setSuccessMessage("")}
              className="ml-auto"
              aria-label="Dismiss success message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={19} />
            <span>{error}</span>
            <button
              onClick={() => setError("")}
              className="ml-auto"
              aria-label="Dismiss error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* Search */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="mb-4 flex items-center gap-2">
            <Search size={18} className="text-emerald-600" />
            <h2 className="font-bold text-slate-800">
              Search Applications
            </h2>
          </div>

          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-3 sm:flex-row"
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
                placeholder="Search by name, email, phone, or message..."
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

          {search && (
            <button
              onClick={() => {
                setSearchInput("");
                setSearch("");
              }}
              className="mt-3 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Clear search
            </button>
          )}
        </div>

        {/* Applications */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-bold text-slate-900">
                Applications to Review
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Review each applicant before granting field worker access.
              </p>
            </div>

            <span className="text-xs font-medium text-slate-400">
              {filteredApplications.length} application
              {filteredApplications.length === 1 ? "" : "s"}
            </span>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <LoaderCircle
                size={34}
                className="animate-spin text-emerald-600"
              />
              <p className="mt-3 text-sm text-slate-500">
                Loading applications...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <AlertCircle size={35} className="text-red-500" />
              <p className="mt-3 font-semibold text-slate-800">
                Could not load applications
              </p>
              <p className="mt-1 text-sm text-slate-500">{error}</p>
              <button
                onClick={fetchApplications}
                className="mt-4 rounded-xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                Try Again
              </button>
            </div>
          ) : filteredApplications.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Users size={27} />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                {applications.length === 0
                  ? "No pending applications"
                  : "No matching applications"}
              </h3>

              <p className="mt-1 max-w-md text-sm text-slate-500">
                {applications.length === 0
                  ? "New resident applications will appear here when they request field worker access."
                  : "Try another search term or clear your search."}
              </p>
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-x-auto lg:block">
                <table className="w-full min-w-[850px] text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Applicant</th>
                      <th className="px-5 py-4 font-semibold">Contact</th>
                      <th className="px-5 py-4 font-semibold">Submitted</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 text-right font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredApplications.map((application) => (
                      <tr
                        key={application._id}
                        className="transition hover:bg-slate-50/70"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                              <UserRound size={19} />
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-bold text-slate-900">
                                {application.fullName}
                              </p>
                              <p className="mt-1 text-xs text-slate-400">
                                Resident applicant
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="flex items-center gap-2 text-sm text-slate-700">
                            <Mail size={14} className="text-slate-400" />
                            {application.email}
                          </p>
                          <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                            <Phone size={13} className="text-slate-400" />
                            {application.phone || "No phone provided"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-500">
                          {formatDate(
                            application.workerApplication?.submittedAt
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge />
                        </td>

                        <td className="px-5 py-4 text-right">
                          <button
                            onClick={() =>
                              openReviewModal(application, "view")
                            }
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                          >
                            <Eye size={15} />
                            Review
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile and tablet cards */}
              <div className="divide-y divide-slate-100 lg:hidden">
                {filteredApplications.map((application) => (
                  <div
                    key={application._id}
                    className="space-y-4 p-4 sm:p-5"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                        <UserRound size={20} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <h3 className="truncate text-sm font-bold text-slate-900">
                          {application.fullName}
                        </h3>
                        <p className="mt-1 break-all text-xs text-slate-500">
                          {application.email}
                        </p>
                        <div className="mt-2">
                          <StatusBadge />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 rounded-xl bg-slate-50 p-3 sm:grid-cols-2">
                      <p className="flex items-center gap-2 text-xs text-slate-600">
                        <Phone size={14} className="shrink-0 text-slate-400" />
                        {application.phone || "No phone provided"}
                      </p>

                      <p className="flex items-center gap-2 text-xs text-slate-600">
                        <CalendarDays size={14} className="shrink-0 text-slate-400" />
                        {formatDate(
                          application.workerApplication?.submittedAt
                        )}
                      </p>
                    </div>

                    <button
                      onClick={() =>
                        openReviewModal(application, "view")
                      }
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      <Eye size={16} />
                      Review Application
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Application review modal */}
      {selectedApplication && (
        <Modal
          title={
            reviewAction === "view"
              ? "Review Worker Application"
              : reviewAction === "approve"
                ? "Approve Application"
                : "Reject Application"
          }
          onClose={closeReviewModal}
        >
          {reviewAction === "view" ? (
            <div className="space-y-5">
              <div className="flex items-center gap-3 rounded-xl bg-emerald-50 p-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-emerald-700">
                  <UserRound size={23} />
                </div>

                <div className="min-w-0">
                  <h3 className="font-bold text-slate-900">
                    {selectedApplication.fullName}
                  </h3>
                  <p className="text-xs text-slate-600">
                    Resident applying for field worker access
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Email
                  </p>
                  <p className="mt-1 break-all text-sm font-medium text-slate-800">
                    {selectedApplication.email}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Phone
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {selectedApplication.phone || "Not provided"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Application Date
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {formatDate(
                      selectedApplication.workerApplication?.submittedAt
                    )}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Application Status
                  </p>
                  <div className="mt-1">
                    <StatusBadge />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <MessageSquare size={17} className="text-emerald-600" />
                  Applicant's Message
                </h4>

                <div className="rounded-xl border border-slate-200 bg-white p-4">
                  <p className="whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {selectedApplication.workerApplication?.message?.trim() ||
                      "The applicant did not provide an additional message."}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm font-semibold text-amber-900">
                  Important
                </p>
                <p className="mt-1 text-xs leading-5 text-amber-800">
                  Approving this application changes the applicant's existing
                  account role to Field Worker. Their account and login
                  credentials will remain the same.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  onClick={() =>
                    openReviewModal(selectedApplication, "reject")
                  }
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <XCircle size={17} />
                  Reject
                </button>

                <button
                  onClick={() =>
                    openReviewModal(selectedApplication, "approve")
                  }
                  className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  <CheckCircle2 size={17} />
                  Approve
                </button>
              </div>
            </div>
          ) : reviewAction === "approve" ? (
            <form onSubmit={handleReview} className="space-y-5">
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 size={20} />
                  <p className="font-bold">Confirm Approval</p>
                </div>

                <p className="mt-2 text-sm leading-6 text-emerald-800">
                  Are you sure you want to approve{" "}
                  <strong>{selectedApplication.fullName}</strong>?
                  Their existing account will be promoted to Field Worker.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={closeReviewModal}
                  disabled={actionLoading}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={actionLoading}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {actionLoading ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <CheckCircle2 size={18} />
                  )}
                  Confirm Approval
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleReview} className="space-y-4">
              <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                <p className="font-bold text-red-800">
                  Reject {selectedApplication.fullName}'s application?
                </p>
                <p className="mt-1 text-xs leading-5 text-red-700">
                  Provide a clear reason. The resident will be able to see
                  this reason and submit another application later.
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
                  maxLength={500}
                  required
                  value={rejectionReason}
                  onChange={(event) =>
                    setRejectionReason(event.target.value)
                  }
                  placeholder="Explain why this application cannot be approved..."
                  className="w-full resize-none rounded-xl border border-slate-200 p-3 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {rejectionReason.length}/500 characters
                </p>
              </div>

              {actionError && (
                <p className="flex items-center gap-2 text-sm text-red-600">
                  <AlertCircle size={16} />
                  {actionError}
                </p>
              )}

              <div className="flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={closeReviewModal}
                  disabled={actionLoading}
                  className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={
                    actionLoading ||
                    rejectionReason.trim().length < 5 ||
                    rejectionReason.trim().length > 500
                  }
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {actionLoading ? (
                    <LoaderCircle size={18} className="animate-spin" />
                  ) : (
                    <XCircle size={18} />
                  )}
                  Confirm Rejection
                </button>
              </div>
            </form>
          )}
        </Modal>
      )}
    </DashboardLayout>
  );
};

export default WorkerApplications;
