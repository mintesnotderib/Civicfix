
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const roleHome = {
  resident: "/resident/dashboard",
  fieldWorker: "/worker/dashboard",
  admin: "/admin/dashboard",
};

const GuestRoute = () => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-emerald-100 border-t-emerald-600" />
          <p className="text-sm font-medium text-slate-600">
            Loading CivicFix...
          </p>
        </div>
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <Navigate
        to={roleHome[user.role] || "/"}
        replace
      />
    );
  }

  return <Outlet />;
};

export default GuestRoute;
