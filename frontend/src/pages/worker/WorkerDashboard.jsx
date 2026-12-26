
import { useCallback, useEffect, useState } from "react";
import {
  ClipboardList,
  Clock3,
  CheckCircle2,
  MapPin,
  BriefcaseBusiness,
  HardHat,
  RefreshCw,
  AlertCircle,
  CalendarDays,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

const getStatusStyle = (status) => {
  const styles = {
    Assigned: "bg-blue-50 text-blue-700",
    "In Progress": "bg-amber-50 text-amber-700",
    Resolved: "bg-emerald-50 text-emerald-700",
    Closed: "bg-slate-100 text-slate-700",
  };

  return styles[status] || "bg-slate-100 text-slate-700";
};

const getPriorityStyle = (priority) => {
  const styles = {
    Low: "bg-slate-100 text-slate-600",
    Medium: "bg-blue-50 text-blue-700",
    High: "bg-orange-50 text-orange-700",
    Urgent: "bg-red-50 text-red-700",
  };

  return styles[priority] || "bg-slate-100 text-slate-600";
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const WorkerDashboard = () => {
  const { user } = useAuth();

  const [activeTasks, setActiveTasks] = useState([]);
  const [activeTotal, setActiveTotal] = useState(0);
  const [completedTotal, setCompletedTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [activeResponse, completedResponse] = await Promise.all([
        api.get("/worker/tasks", {
          params: { page: 1, limit: 50 },
        }),
        api.get("/worker/tasks/completed", {
          params: { page: 1, limit: 50 },
        }),
      ]);

      const activeData = activeResponse.data;
      const completedData = completedResponse.data;

      setActiveTasks(activeData.tasks || []);
      setActiveTotal(activeData.total || 0);
      setCompletedTotal(completedData.total || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your dashboard. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const inProgressCount = activeTasks.filter(
    (task) => task.status === "In Progress"
  ).length;

  const assignedCount = activeTasks.filter(
    (task) => task.status === "Assigned"
  ).length;

  const stats = [
    {
      label: "Active Tasks",
      value: activeTotal,
      description: `${assignedCount} waiting to start`,
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-600",
    },
    {
      label: "In Progress",
      value: inProgressCount,
      description: "Tasks currently underway",
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Completed",
      value: completedTotal,
      description: "Resolved and closed tasks",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Welcome */}
        <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white sm:p-8">
          <div className="relative z-10 max-w-2xl">
            <p className="mb-2 text-sm font-medium text-emerald-400">
              FIELD OPERATIONS
            </p>

            <h1 className="text-2xl font-extrabold sm:text-3xl">
              Welcome, {user?.fullName?.split(" ")[0] || "Worker"}!
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-slate-300 sm:text-base">
              Manage your assigned city tasks, update their progress,
              and help improve the community through your work.
            </p>

            <div className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-white">
              <HardHat size={19} />
              Field Worker Workspace
            </div>
          </div>

          <div className="absolute -right-10 -top-16 h-64 w-64 rounded-full border-[35px] border-white/5" />
          <div className="absolute -bottom-24 right-28 h-48 w-48 rounded-full bg-emerald-500/10" />
        </section>

        {/* Statistics */}
        <section>
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Work Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your task performance at a glance.
              </p>
            </div>

            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>

          {error && (
            <div className="mb-5 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-sm text-red-700">
                <AlertCircle size={19} className="shrink-0" />
                {error}
              </div>

              <button
                onClick={fetchDashboardData}
                className="text-sm font-bold text-red-700 hover:underline"
              >
                Try again
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map((stat) => {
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
                      {loading ? "—" : stat.value}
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

        {/* Active tasks */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-slate-900">
                My Assigned Tasks
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your current assignments from the administration.
              </p>
            </div>

            <BriefcaseBusiness
              size={23}
              className="shrink-0 text-emerald-600"
            />
          </div>

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-xl border border-slate-100 p-5"
                >
                  <div className="h-4 w-1/2 rounded bg-slate-200" />
                  <div className="mt-3 h-3 w-2/3 rounded bg-slate-100" />
                  <div className="mt-4 h-3 w-1/3 rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : activeTasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="rounded-full bg-slate-100 p-5">
                <ClipboardList size={30} className="text-slate-400" />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                No active tasks
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                When an administrator assigns reports to you, they
                will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {activeTasks.slice(0, 5).map((task) => (
                <div
                  key={task._id}
                  className="rounded-xl border border-slate-200 p-4 transition hover:border-emerald-200 hover:bg-slate-50/50 sm:p-5"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-slate-900">
                        {task.title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {task.category}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(task.status)}`}
                      >
                        {task.status}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${getPriorityStyle(task.priority)}`}
                      >
                        {task.priority} Priority
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col gap-2 text-xs text-slate-500 sm:flex-row sm:items-center sm:gap-5">
                    <span className="flex items-center gap-1.5">
                      <MapPin size={14} className="shrink-0" />
                      {task.location?.address || "Location unavailable"}
                    </span>

                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={14} />
                      {formatDate(task.createdAt)}
                    </span>
                  </div>
                </div>
              ))}

              {activeTasks.length > 5 && (
                <p className="pt-2 text-center text-sm text-slate-500">
                  Showing 5 of {activeTotal} active tasks.
                </p>
              )}
            </div>
          )}
        </section>

        {/* Reminder */}
        <section className="flex flex-col gap-4 rounded-2xl border border-emerald-100 bg-emerald-50 p-5 sm:flex-row sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-700">
            <MapPin size={23} />
          </div>

          <div className="flex-1">
            <h3 className="font-bold text-emerald-900">
              Complete every task responsibly
            </h3>
            <p className="mt-1 text-sm text-emerald-800">
              Update task progress and provide evidence when work is finished.
            </p>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
};

export default WorkerDashboard;
