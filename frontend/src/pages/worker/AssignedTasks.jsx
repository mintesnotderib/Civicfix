
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ClipboardList,
  Search,
  MapPin,
  CalendarDays,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Clock3,
  Filter,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";

import DashboardLayout from "../../layouts/DashboardLayout";
import api from "../../services/api";

const statusStyles = {
  Assigned: "bg-blue-50 text-blue-700 border-blue-100",
  "In Progress": "bg-amber-50 text-amber-700 border-amber-100",
};

const priorityStyles = {
  Low: "bg-slate-100 text-slate-600",
  Medium: "bg-blue-50 text-blue-700",
  High: "bg-orange-50 text-orange-700",
  Urgent: "bg-red-50 text-red-700",
};

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const AssignedTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);

  const [status, setStatus] = useState("All");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page,
        limit: 10,
      };

      if (status !== "All") {
        params.status = status;
      }

      const response = await api.get("/worker/tasks", { params });

      const result = response.data;

      setTasks(result.tasks || []);
      setTotal(result.total || 0);
      setPages(result.pages || 1);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your assigned tasks. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  // Search current page results locally.
  const filteredTasks = tasks.filter((task) => {
    const query = search.trim().toLowerCase();

    if (!query) return true;

    return (
      task.title?.toLowerCase().includes(query) ||
      task.category?.toLowerCase().includes(query) ||
      task.location?.address?.toLowerCase().includes(query)
    );
  });

  const handleStatusChange = (value) => {
    setStatus(value);
    setPage(1);
  };

  return (
    <DashboardLayout>
      <div className="space-y-7">
        {/* Page heading */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-emerald-700">
              <ClipboardList size={17} />
              Field Operations
            </div>

            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
              My Tasks
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              View and manage reports assigned to you.
            </p>
          </div>

          <button
            onClick={fetchTasks}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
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
                  Matching Tasks
                </p>
                <p className="mt-2 text-3xl font-extrabold text-slate-900">
                  {total}
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Tasks matching the selected status
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <ClipboardList size={24} />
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
                  {page} <span className="text-lg text-slate-400">/ {pages}</span>
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  {tasks.length} tasks displayed
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <CheckCircle2 size={24} />
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search
                size={19}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by title, category or location..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
              />
            </div>

            <div className="flex items-center gap-3">
              <Filter size={18} className="shrink-0 text-slate-400" />

              <select
                value={status}
                onChange={(event) =>
                  handleStatusChange(event.target.value)
                }
                className="w-full min-w-0 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 outline-none focus:border-emerald-500 sm:w-48"
              >
                <option value="All">All Active Tasks</option>
                <option value="Assigned">Assigned</option>
                <option value="In Progress">In Progress</option>
              </select>
            </div>
          </div>
        </div>

        {/* Task list */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Assigned Tasks
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {filteredTasks.length} tasks shown on this page
              </p>
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <div className="h-5 w-1/3 rounded bg-slate-200" />
                  <div className="mt-4 h-4 w-2/3 rounded bg-slate-100" />
                  <div className="mt-5 h-10 w-full rounded bg-slate-100" />
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-100 bg-red-50 p-8 text-center">
              <AlertCircle
                size={30}
                className="mx-auto text-red-500"
              />
              <p className="mt-3 font-semibold text-red-800">
                Something went wrong
              </p>
              <p className="mt-1 text-sm text-red-600">{error}</p>
              <button
                onClick={fetchTasks}
                className="mt-4 rounded-xl bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Try Again
              </button>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <ClipboardList size={30} />
              </div>

              <h3 className="mt-4 text-lg font-bold text-slate-800">
                {search
                  ? "No matching tasks found"
                  : "No active tasks"}
              </h3>

              <p className="mx-auto mt-2 max-w-sm text-sm text-slate-500">
                {search
                  ? "Try another search term."
                  : "You don't have any tasks assigned to you right now. New assignments will appear here."}
              </p>

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="mt-4 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTasks.map((task) => (
                <article
                  key={task._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-200 hover:shadow-md sm:p-6"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="mb-3 flex flex-wrap items-center gap-2">
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                            statusStyles[task.status] ||
                            "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {task.status}
                        </span>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            priorityStyles[task.priority] ||
                            "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {task.priority || "Normal"} Priority
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-slate-900">
                        {task.title}
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        {task.category}
                      </p>

                      <div className="mt-4 flex flex-col gap-2 text-sm text-slate-500 sm:flex-row sm:flex-wrap sm:gap-5">
                        <span className="flex items-start gap-2">
                          <MapPin
                            size={16}
                            className="mt-0.5 shrink-0 text-emerald-600"
                          />
                          {task.location?.address ||
                            "Location not provided"}
                        </span>

                        <span className="flex items-center gap-2">
                          <CalendarDays
                            size={16}
                            className="text-slate-400"
                          />
                          {formatDate(task.createdAt)}
                        </span>
                      </div>
                    </div>

                    <Link
                      to={`/worker/tasks/${task._id}`}
                      className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                    >
                      View Task
                      <ArrowRight size={17} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Pagination */}
        {!loading && !error && pages > 1 && (
          <div className="flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row">
            <p className="text-sm text-slate-500">
              Page <span className="font-bold text-slate-800">{page}</span>{" "}
              of <span className="font-bold text-slate-800">{pages}</span>
            </p>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPage((current) => current - 1)}
                disabled={page === 1}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <button
                onClick={() => setPage((current) => current + 1)}
                disabled={page === pages}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AssignedTasks;
