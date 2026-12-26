
import { useEffect, useState } from "react";
import {
  FilePlus2,
  ClipboardList,
  Clock3,
  CheckCircle2,
  ArrowRight,
  MapPin,
  Lightbulb,
  RefreshCw,
  AlertCircle,
  Activity,
  XCircle,
  CalendarDays,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

const statusStyles = {
  Submitted: "bg-blue-50 text-blue-700 ring-blue-600/20",
  "Under Review": "bg-amber-50 text-amber-700 ring-amber-600/20",
  Assigned: "bg-violet-50 text-violet-700 ring-violet-600/20",
  "In Progress": "bg-sky-50 text-sky-700 ring-sky-600/20",
  Resolved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  Closed: "bg-slate-100 text-slate-700 ring-slate-600/20",
  Rejected: "bg-rose-50 text-rose-700 ring-rose-600/20",
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const ResidentDashboard = () => {
  const { user } = useAuth();

  const [dashboard, setDashboard] = useState({
    stats: {
      totalReports: 0,
      pendingReports: 0,
      inProgressReports: 0,
      resolvedReports: 0,
      rejectedReports: 0,
    },
    recentReports: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = async () => {
    try {
      setError("");
      setLoading(true);

      const response = await api.get("/resident/dashboard");

      setDashboard({
        stats: response.data.stats,
        recentReports: response.data.recentReports,
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your dashboard. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const stats = [
    {
      label: "My Reports",
      value: dashboard.stats.totalReports,
      description: "Reports you have submitted",
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Pending",
      value: dashboard.stats.pendingReports,
      description: "Waiting for review",
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "In Progress",
      value: dashboard.stats.inProgressReports,
      description: "Being handled by workers",
      icon: Activity,
      color: "bg-sky-50 text-sky-600",
    },
    {
      label: "Resolved",
      value: dashboard.stats.resolvedReports,
      description: "Resolved or closed reports",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Rejected",
      value: dashboard.stats.rejectedReports,
      description: "Reports not approved",
      icon: XCircle,
      color: "bg-rose-50 text-rose-600",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome */}
        <section className="relative overflow-hidden rounded-3xl bg-emerald-700 p-6 text-white shadow-lg shadow-emerald-900/10 sm:p-8 lg:p-10">
          <div className="relative z-10 max-w-2xl">
            <p className="mb-2 text-xs font-bold tracking-[0.18em] text-emerald-100 sm:text-sm">
              RESIDENT WORKSPACE
            </p>

            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
              Welcome back, {user?.fullName?.split(" ")[0] || "Resident"}!
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-emerald-50 sm:text-base">
              Help make your community better. Report problems around your
              city and follow their progress until they are resolved.
            </p>

            <Link
              to="/resident/reports/new"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-emerald-800 shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-50"
            >
              <FilePlus2 size={18} />
              Report an Issue
              <ArrowRight size={17} />
            </Link>
          </div>

          <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
          <div className="absolute -bottom-24 right-32 h-48 w-48 rounded-full bg-emerald-600/70" />
          <div className="absolute right-10 top-10 hidden h-20 w-20 rounded-2xl border border-white/10 bg-white/5 sm:block" />
        </section>

        {/* Error state */}
        {error && (
          <div className="flex flex-col gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 shrink-0 text-rose-600" size={20} />
              <div>
                <p className="font-semibold text-rose-800">
                  Dashboard could not load
                </p>
                <p className="mt-1 text-sm text-rose-700">{error}</p>
              </div>
            </div>

            <button
              onClick={fetchDashboard}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-rose-700"
            >
              <RefreshCw size={16} />
              Try again
            </button>
          </div>
        )}

        {/* Statistics */}
        <section>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Your Activity
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                An overview of your community reports.
              </p>
            </div>

            <button
              onClick={fetchDashboard}
              disabled={loading}
              className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={15}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${stat.color}`}>
                      <Icon size={22} />
                    </div>

                    {loading ? (
                      <div className="h-8 w-12 animate-pulse rounded-lg bg-slate-100" />
                    ) : (
                      <span className="text-2xl font-extrabold tabular-nums text-slate-900">
                        {stat.value}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-5 font-bold text-slate-800">
                    {stat.label}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {stat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Reports and Information */}
        <section className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Recent Reports */}
          <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-bold text-slate-900">Recent Reports</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Keep track of issues you report.
                </p>
              </div>

              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <ClipboardList size={22} />
              </div>
            </div>

            <div className="mt-6">
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((item) => (
                    <div
                      key={item}
                      className="animate-pulse rounded-xl border border-slate-100 p-4"
                    >
                      <div className="h-4 w-2/3 rounded bg-slate-100" />
                      <div className="mt-3 h-3 w-1/3 rounded bg-slate-100" />
                      <div className="mt-4 h-6 w-24 rounded-full bg-slate-100" />
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="py-10 text-center">
                  <p className="text-sm text-slate-500">
                    Recent reports are temporarily unavailable.
                  </p>
                </div>
              ) : dashboard.recentReports.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 px-4 py-12 text-center">
                  <div className="rounded-full bg-white p-5 shadow-sm">
                    <ClipboardList size={30} className="text-slate-400" />
                  </div>

                  <h3 className="mt-4 font-bold text-slate-800">
                    No reports yet
                  </h3>

                  <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                    Once you submit a community issue, you can track its
                    status and updates here.
                  </p>

                  <Link
                    to="/resident/reports/new"
                    className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
                  >
                    <FilePlus2 size={17} />
                    Submit your first report
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {dashboard.recentReports.map((report) => (
                    <div
                      key={report._id}
                      className="rounded-xl border border-slate-200 p-4 transition hover:border-emerald-200 hover:bg-emerald-50/30"
                    >
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div className="min-w-0">
                          <h3 className="break-words font-bold text-slate-800">
                            {report.title}
                          </h3>

                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-500">
                            <span className="rounded-md bg-slate-100 px-2 py-1 font-medium text-slate-600">
                              {report.category}
                            </span>

                            <span className="inline-flex items-center gap-1">
                              <MapPin size={13} />
                              {report.location?.address || "Location unavailable"}
                            </span>
                          </div>
                        </div>

                        <span
                          className={`inline-flex w-fit shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${
                            statusStyles[report.status] ||
                            "bg-slate-100 text-slate-700 ring-slate-600/20"
                          }`}
                        >
                          {report.status}
                        </span>
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                          <CalendarDays size={14} />
                          {formatDate(report.createdAt)}
                        </span>

                        <span className="text-xs font-medium text-slate-500">
                          Priority: {report.priority}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Information */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Lightbulb size={22} />
              </div>
              <h2 className="font-bold text-slate-900">Quick Information</h2>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Report clearly
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Describe the issue and provide its exact location.
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Add photographs
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Images help city officials understand the problem.
                </p>
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Follow progress
                </p>
                <p className="mt-1 text-sm leading-6 text-slate-500">
                  Check your reports regularly for status updates.
                </p>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
              <MapPin size={18} className="shrink-0" />
              <span>Make your community better.</span>
            </div>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default ResidentDashboard;
