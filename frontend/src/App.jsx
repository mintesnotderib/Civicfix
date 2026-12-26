
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";

import Home from "./pages/public/Home";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import ResidentDashboard from "./pages/resident/ResidentDashboard";
import CreateReport from "./pages/resident/CreateReport";
import MyReports from "./pages/resident/MyReports";
import ReportDetails from "./pages/resident/ReportDetails";
import WorkerApplication from "./pages/resident/WorkerApplications";

import WorkerDashboard from "./pages/worker/WorkerDashboard";
import AssignedTasks from "./pages/worker/AssignedTasks";
import TaskDetails from "./pages/worker/TaskDetails";

import AdminDashboard from "./pages/admin/AdminDashboard";
import Reports from "./pages/admin/Reports";
import WorkerApplications from "./pages/admin/WorkerApplications";

const App = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Home />} />

          {/* Guest routes */}
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
          </Route>

          {/* Resident routes */}
          <Route element={<ProtectedRoute allowedRoles={["resident"]} />}>
            <Route
              path="/resident/dashboard"
              element={<ResidentDashboard />}
            />
            <Route
              path="/resident/reports"
              element={<MyReports />}
            />
            <Route
              path="/resident/reports/new"
              element={<CreateReport />}
            />
            <Route
              path="/resident/reports/:id"
              element={<ReportDetails />}
            />
            <Route
              path="/resident/worker-application"
              element={<WorkerApplication />}
            />
          </Route>

          {/* Field worker routes */}
          <Route element={<ProtectedRoute allowedRoles={["fieldWorker"]} />}>
            <Route
              path="/worker/dashboard"
              element={<WorkerDashboard />}
            />
            <Route
              path="/worker/tasks"
              element={<AssignedTasks />}
            />
            <Route
              path="/worker/tasks/:id"
              element={<TaskDetails />}
            />
          </Route>

          {/* Admin routes */}
          <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
            <Route
              path="/admin/dashboard"
              element={<AdminDashboard />}
            />
            <Route
              path="/admin/reports"
              element={<Reports />}
            />
            <Route
              path="/admin/worker-applications"
              element={<WorkerApplications />}
            />
          </Route>

          {/* Unknown routes */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
};

export default App;
