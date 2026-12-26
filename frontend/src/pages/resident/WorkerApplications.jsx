
import { useCallback, useEffect, useState } from "react";
import {
  UserRoundPlus,
  Clock3,
  CheckCircle2,
  XCircle,
  Send,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
  ShieldCheck,
  Info,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

const WorkerApplications = () => {
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchApplication = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/worker-applications/me");

      setApplication(
        response.data.application ||
        response.data.workerApplication ||
        null
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your worker application."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchApplication();
  }, [fetchApplication]);

  const status = application?.status || "notApplied";

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const response = await api.post("/worker-applications", {
        message: message.trim(),
      });

      setApplication(
        response.data.application ||
        response.data.workerApplication ||
        application
      );

      setMessage("");
      setSuccess(
        response.data.message ||
          "Your application has been submitted successfully."
      );

      await fetchApplication();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to submit your application."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const statusConfig = {
    notApplied: {
      title: "Not Applied",
      description: "You have not submitted a worker application yet.",
      icon: UserRoundPlus,
      color: "text-slate-600",
      background: "bg-slate-100",
    },
    pending: {
      title: "Pending Review",
      description: "Your application is waiting for administrator review.",
      icon: Clock3,
      color: "text-amber-700",
      background: "bg-amber-50",
    },
    approved: {
      title: "Application Approved",
      description: "Your account has been approved for field worker access.",
      icon: CheckCircle2,
      color: "text-emerald-700",
      background: "bg-emerald-50",
    },
    rejected: {
      title: "Application Rejected",
      description: "Your application was not approved.",
      icon: XCircle,
      color: "text-red-700",
      background: "bg-red-50",
    },
  };

  const currentStatus =
    statusConfig[status] || statusConfig.notApplied;

  const StatusIcon = currentStatus.icon;

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-700">
            <UserRoundPlus size={18} />
            Resident Workspace
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Become a Field Worker
          </h1>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Apply to help your community by working on reported city issues.
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <span>{success}</span>
          </div>
        )}

        {loading ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20">
            <LoaderCircle
              size={34}
              className="animate-spin text-emerald-600"
            />
            <p className="mt-3 text-sm text-slate-500">
              Loading your application...
            </p>
          </div>
        ) : (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start gap-4">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${currentStatus.background} ${currentStatus.color}`}
                >
                  <StatusIcon size={24} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-500">
                    Application Status
                  </p>

                  <h2 className={`mt-1 text-xl font-bold ${currentStatus.color}`}>
                    {currentStatus.title}
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {currentStatus.description}
                  </p>
                </div>

                <button
                  onClick={fetchApplication}
                  disabled={loading}
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50"
                  aria-label="Refresh application"
                >
                  <RefreshCw size={17} />
                </button>
              </div>
            </div>

            {status === "pending" && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <div className="flex items-start gap-3">
                  <Clock3
                    size={21}
                    className="mt-0.5 shrink-0 text-amber-700"
                  />
                  <div>
                    <h3 className="font-bold text-amber-900">
                      Application under review
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-amber-800">
                      Your application has been received. Please wait while
                      an administrator reviews it. You will continue using
                      your resident account until approval.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {status === "approved" && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    size={22}
                    className="mt-0.5 shrink-0 text-emerald-700"
                  />
                  <div>
                    <h3 className="font-bold text-emerald-900">
                      Welcome to the field worker team!
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-emerald-800">
                      Your existing account has been promoted to Field
                      Worker. Sign out and log in again, selecting
                      Field Worker as your account role.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {status === "rejected" && (
              <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
                <div className="flex items-start gap-3">
                  <Info
                    size={21}
                    className="mt-0.5 shrink-0 text-red-700"
                  />
                  <div>
                    <h3 className="font-bold text-red-900">
                      Administrator feedback
                    </h3>
                    <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-red-800">
                      {application?.rejectionReason ||
                        "No rejection reason was provided."}
                    </p>
                    <p className="mt-2 text-xs text-red-700">
                      You may submit a new application after addressing
                      the feedback.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {(status === "notApplied" || status === "rejected") && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-6">
                  <h2 className="text-lg font-bold text-slate-900">
                    {status === "rejected"
                      ? "Submit a New Application"
                      : "Worker Application Form"}
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    Tell us why you want to become a field worker and
                    how you can contribute to your community.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label
                      htmlFor="applicationMessage"
                      className="mb-2 block text-sm font-semibold text-slate-700"
                    >
                      Why do you want to become a field worker?
                    </label>

                    <textarea
                      id="applicationMessage"
                      rows={6}
                      maxLength={1000}
                      value={message}
                      onChange={(event) => setMessage(event.target.value)}
                      placeholder="Explain your motivation, relevant experience, and how you would help improve your community..."
                      className="w-full resize-y rounded-xl border border-slate-200 p-4 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                    />

                    <p className="mt-2 text-right text-xs text-slate-400">
                      {message.length}/1000 characters
                    </p>
                  </div>

                  <div className="rounded-xl bg-slate-50 p-4">
                    <div className="flex items-start gap-3">
                      <Info
                        size={18}
                        className="mt-0.5 shrink-0 text-slate-500"
                      />
                      <p className="text-xs leading-5 text-slate-600">
                        Your existing resident account will remain the
                        same. If approved, your account role will change
                        to Field Worker, and you will be able to access
                        assigned tasks.
                      </p>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {submitting ? (
                      <LoaderCircle size={18} className="animate-spin" />
                    ) : (
                      <Send size={17} />
                    )}

                    {submitting
                      ? "Submitting Application..."
                      : "Submit Application"}
                  </button>
                </form>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default WorkerApplications;
