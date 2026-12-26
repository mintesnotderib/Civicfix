
import { useEffect, useState } from "react";
import {
  Users,
  ClipboardList,
  Clock3,
  CheckCircle2,
  ShieldCheck,
  Activity,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  MapPin,
  UserRound,
  HardHat,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const STATUS_COLORS = {
  Submitted: "#3b82f6",
  "Under Review": "#f59e0b",
  Assigned: "#8b5cf6",
  "In Progress": "#f97316",
  Resolved: "#10b981",
  Closed: "#64748b",
  Rejected: "#ef4444",
};

const CATEGORY_COLORS = [
  "#2563eb",
  "#10b981",
  "#f59e0b",
  "#8b5cf6",
  "#f97316",
  "#06b6d4",
  "#ef4444",
];

const AdminDashboard = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [recentReports, setRecentReports] = useState([]);
  const [analytics, setAnalytics] = useState({
    categoryBreakdown: [],
    statusBreakdown: [],
    monthlyReports: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [analyticsError, setAnalyticsError] = useState("");

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");
    setAnalyticsError("");

    const results = await Promise.allSettled([
      api.get("/admin/reports/stats"),
      api.get("/admin/reports/analytics"),
    ]);

    const [statsResult, analyticsResult] = results;

    if (statsResult.status === "fulfilled") {
      setStats(statsResult.value.data.stats);
      setRecentReports(statsResult.value.data.recentReports || []);
    } else {
      setError(
        statsResult.reason?.response?.data?.message ||
          "Unable to load dashboard information. Please try again."
      );
    }

    if (analyticsResult.status === "fulfilled") {
      setAnalytics(
        analyticsResult.value.data.analytics || {
          categoryBreakdown: [],
          statusBreakdown: [],
          monthlyReports: [],
        }
      );
    } else {
      setAnalyticsError(
        analyticsResult.reason?.response?.data?.message ||
          "Unable to load report analytics."
      );
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const statCards = [
    {
      label: "Total Reports",
      value: stats?.totalReports ?? 0,
      description: "All submitted city reports",
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "Pending Review",
      value: stats?.pendingReview ?? 0,
      description: "Reports awaiting review",
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Resolved Reports",
      value: stats?.resolvedReports ?? 0,
      description: "Resolved and closed issues",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Registered Users",
      value: stats?.registeredUsers ?? 0,
      description: "All registered accounts",
      icon: Users,
      color: "bg-violet-50 text-violet-600",
    },
  ];

  const getStatusStyle = (status) => {
    const styles = {
      Submitted: "bg-blue-50 text-blue-700",
      "Under Review": "bg-amber-50 text-amber-700",
      Assigned: "bg-violet-50 text-violet-700",
      "In Progress": "bg-orange-50 text-orange-700",
      Resolved: "bg-emerald-50 text-emerald-700",
      Closed: "bg-slate-100 text-slate-700",
      Rejected: "bg-red-50 text-red-700",
    };

    return styles[status] || "bg-slate-100 text-slate-600";
  };

  const getPriorityStyle = (priority) => {
    const styles = {
      Low: "text-slate-500",
      Medium: "text-blue-600",
      High: "text-orange-600",
      Urgent: "text-red-600",
    };

    return styles[priority] || "text-slate-500";
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const hasAnalytics =
    analytics.categoryBreakdown.length > 0 ||
    analytics.statusBreakdown.length > 0 ||
    analytics.monthlyReports.length > 0;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome */}
        <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white sm:p-8">
          <div className="relative z-10 max-w-2xl">
            <p className="mb-2 text-sm font-medium text-emerald-400">
              ADMINISTRATION
            </p>

            <h1 className="text-2xl font-extrabold sm:text-3xl">
              Welcome, {user?.fullName?.split(" ")[0] || "Administrator"}!
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300 sm:text-base">
              Oversee community reports, coordinate field workers,
              and monitor the progress of city services.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white">
              <ShieldCheck size={19} />
              Administrator Workspace
            </div>
          </div>

          <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full border-[35px] border-white/5" />
          <div className="absolute -bottom-24 right-28 h-48 w-48 rounded-full bg-emerald-500/10" />
        </section>

        {/* Dashboard error */}
        {error && (
          <div className="flex flex-col gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 shrink-0 text-red-600" size={20} />
              <div>
                <p className="font-semibold text-red-800">
                  Dashboard loading failed
                </p>
                <p className="mt-1 text-sm text-red-700">{error}</p>
              </div>
            </div>

            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-60"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        )}

        {/* Statistics */}
        <section>
          <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                System Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Monitor the overall CivicFix activity.
              </p>
            </div>

            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {statCards.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${stat.color}`}>
                      <Icon size={22} />
                    </div>

                    <span className="text-2xl font-extrabold text-slate-900">
                      {loading && !stats
                        ? "—"
                        : stat.value.toLocaleString()}
                    </span>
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

        {/* Operational Overview */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
                <Activity size={21} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Active Reports</p>
                <p className="text-2xl font-extrabold text-slate-900">
                  {loading && !stats
                    ? "—"
                    : (stats?.reportsInProgress ?? 0).toLocaleString()}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Assigned and in-progress reports
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
                <HardHat size={21} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Active Workers</p>
                <p className="text-2xl font-extrabold text-slate-900">
                  {loading && !stats
                    ? "—"
                    : (stats?.activeWorkers ?? 0).toLocaleString()}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Active field worker accounts
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
                <Clock3 size={21} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Worker Applications</p>
                <p className="text-2xl font-extrabold text-slate-900">
                  {loading && !stats
                    ? "—"
                    : (stats?.pendingWorkerApplications ?? 0).toLocaleString()}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Applications waiting for approval
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <TrendingUp size={21} />
              </div>
              <div>
                <p className="text-sm text-slate-500">Resolution Rate</p>
                <p className="text-2xl font-extrabold text-slate-900">
                  {loading && !stats
                    ? "—"
                    : stats?.totalReports
                      ? `${Math.round(
                          (stats.resolvedReports / stats.totalReports) * 100
                        )}%`
                      : "0%"}
                </p>
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Resolved and closed reports
            </p>
          </div>
        </section>

        {/* Analytics */}
        <section>
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-900">
              Reports Analytics
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Understand report categories, current statuses, and monthly activity.
            </p>
          </div>

          {analyticsError && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {analyticsError}
            </div>
          )}

          {loading && !hasAnalytics ? (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="h-80 animate-pulse rounded-2xl border border-slate-200 bg-white"
                />
              ))}
            </div>
          ) : !hasAnalytics ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <Activity size={32} className="mx-auto text-slate-300" />
              <p className="mt-3 font-semibold text-slate-700">
                No analytics data available
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Report analytics will appear here when data is available.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              {/* Category Breakdown */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="font-bold text-slate-900">
                  Reports by Category
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Number of reports in each category.
                </p>

                {analytics.categoryBreakdown.length === 0 ? (
                  <p className="py-20 text-center text-sm text-slate-500">
                    No category data available.
                  </p>
                ) : (
                  <div className="mt-5 h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={analytics.categoryBreakdown}
                        margin={{ top: 10, right: 10, left: -20, bottom: 5 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="category"
                          tick={{ fontSize: 11 }}
                          interval={0}
                          angle={-15}
                          textAnchor="end"
                          height={55}
                        />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar
                          dataKey="count"
                          name="Reports"
                          radius={[6, 6, 0, 0]}
                          fill="#2563eb"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Status Breakdown */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <h3 className="font-bold text-slate-900">
                  Reports by Status
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Current distribution of report statuses.
                </p>

                {analytics.statusBreakdown.length === 0 ? (
                  <p className="py-20 text-center text-sm text-slate-500">
                    No status data available.
                  </p>
                ) : (
                  <div className="mt-3 h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={analytics.statusBreakdown}
                          dataKey="count"
                          nameKey="status"
                          cx="50%"
                          cy="45%"
                          outerRadius={95}
                          innerRadius={48}
                          paddingAngle={3}
                        >
                          {analytics.statusBreakdown.map((item) => (
                            <Cell
                              key={item.status}
                              fill={
                                STATUS_COLORS[item.status] || "#94a3b8"
                              }
                            />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend
                          verticalAlign="bottom"
                          height={45}
                          wrapperStyle={{ fontSize: "11px" }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>

              {/* Monthly Reports */}
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
                <h3 className="font-bold text-slate-900">
                  Monthly Reports
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Number of reports submitted during the last six months.
                </p>

                {analytics.monthlyReports.length === 0 ? (
                  <p className="py-20 text-center text-sm text-slate-500">
                    No monthly report data available.
                  </p>
                ) : (
                  <div className="mt-5 h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={analytics.monthlyReports}
                        margin={{ top: 10, right: 20, left: -15, bottom: 5 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="month"
                          tick={{ fontSize: 12 }}
                        />
                        <YAxis allowDecimals={false} />
                        <Tooltip
                          labelFormatter={(label, payload) => {
                            const year = payload?.[0]?.payload?.year;
                            return year ? `${label} ${year}` : label;
                          }}
                        />
                        <Bar
                          dataKey="count"
                          name="Reports submitted"
                          fill="#10b981"
                          radius={[7, 7, 0, 0]}
                          maxBarSize={65}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Recent Reports */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-slate-900">Recent Reports</h2>
              <p className="mt-1 text-sm text-slate-500">
                The latest five reports submitted to CivicFix.
              </p>
            </div>

            <div className="inline-flex items-center gap-2 text-sm font-medium text-slate-500">
              <ClipboardList size={17} />
              {recentReports.length} reports
            </div>
          </div>

          {loading && recentReports.length === 0 ? (
            <div className="space-y-4 p-5">
              {[1, 2, 3].map((item) => (
                <div key={item} className="animate-pulse">
                  <div className="h-4 w-1/3 rounded bg-slate-200" />
                  <div className="mt-2 h-3 w-2/3 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : recentReports.length === 0 ? (
            <div className="p-10 text-center">
              <ClipboardList
                size={32}
                className="mx-auto text-slate-300"
              />
              <p className="mt-3 font-semibold text-slate-700">
                No reports available
              </p>
              <p className="mt-1 text-sm text-slate-500">
                New community reports will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentReports.map((report) => (
                <div
                  key={report._id}
                  className="flex flex-col gap-3 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-900">
                        {report.title}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(
                          report.status
                        )}`}
                      >
                        {report.status}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <ClipboardList size={14} />
                        {report.category}
                      </span>

                      <span className="inline-flex items-center gap-1">
                        <UserRound size={14} />
                        {report.resident?.fullName || "Unknown resident"}
                      </span>

                      <span className="inline-flex items-center gap-1">
                        <MapPin size={14} />
                        {report.location?.address || "Location unavailable"}
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-2">
                    <span
                      className={`text-xs font-bold ${getPriorityStyle(
                        report.priority
                      )}`}
                    >
                      {report.priority || "Medium"} Priority
                    </span>

                    <span className="text-xs text-slate-400">
                      {formatDate(report.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* System Information */}
        <section className="flex flex-col gap-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-5 sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700">
            <TrendingUp size={23} />
          </div>

          <div>
            <h3 className="font-bold text-emerald-900">
              Building a better city through CivicFix
            </h3>
            <p className="mt-1 text-sm text-emerald-800">
              Manage reports efficiently and improve public service delivery.
            </p>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
