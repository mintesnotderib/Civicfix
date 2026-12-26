
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  MapPin,
  Menu,
  X,
  LogOut,
  ShieldCheck,
  UserRound,
  Building2,
  FileText,
  PlusCircle,
  ClipboardList,
  UserRoundPlus,
  ClipboardCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

const roleConfig = {
  resident: {
    label: "Resident",
    description: "Community member",
    dashboard: "Resident Dashboard",
    icon: UserRound,
  },
  fieldWorker: {
    label: "Field Worker",
    description: "Field operations",
    dashboard: "Worker Dashboard",
    icon: MapPin,
  },
  admin: {
    label: "Administrator",
    description: "System management",
    dashboard: "Admin Dashboard",
    icon: ShieldCheck,
  },
};

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const config = roleConfig[user?.role] || roleConfig.resident;
  const RoleIcon = config.icon;

  const initials = user?.fullName
    ? user.fullName
        .trim()
        .split(" ")
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase()
    : "CF";

  const dashboardPath = {
    resident: "/resident/dashboard",
    fieldWorker: "/worker/dashboard",
    admin: "/admin/dashboard",
  }[user?.role] || "/";

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const navigation = [
    {
      name: "Dashboard",
      path: dashboardPath,
      icon: LayoutDashboard,
      end: true,
    },

    ...(user?.role === "resident"
      ? [
          {
            name: "My Reports",
            path: "/resident/reports",
            icon: FileText,
          },
          {
            name: "Create Report",
            path: "/resident/reports/new",
            icon: PlusCircle,
            end: true,
          },
          {
            name: "Become a Field Worker",
            path: "/resident/worker-application",
            icon: UserRoundPlus,
            end: true,
          },
        ]
      : []),

    ...(user?.role === "fieldWorker"
      ? [
          {
            name: "My Tasks",
            path: "/worker/tasks",
            icon: ClipboardList,
          },
        ]
      : []),

    ...(user?.role === "admin"
      ? [
          {
            name: "Reports",
            path: "/admin/reports",
            icon: FileText,
          },
          {
            name: "Worker Applications",
            path: "/admin/worker-applications",
            icon: ClipboardCheck,
          },
        ]
      : []),
  ];

  const SidebarContent = ({ mobile = false }) => (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-20 items-center gap-3 border-b border-slate-200 px-6">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/20">
          <Building2 size={23} />
        </div>

        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900">
            Civic<span className="text-emerald-600">Fix</span>
          </h1>
          <p className="text-xs text-slate-500">
            Smart City Management
          </p>
        </div>

        {mobile && (
          <button
            onClick={() => setMobileMenuOpen(false)}
            className="ml-auto rounded-lg p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Close menu"
          >
            <X size={21} />
          </button>
        )}
      </div>

      {/* Role information */}
      <div className="mx-4 mt-6 rounded-2xl bg-emerald-50 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
            <RoleIcon size={20} />
          </div>

          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-800">
              {config.label}
            </p>
            <p className="text-xs text-slate-500">
              {config.description}
            </p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-7">
        <p className="mb-3 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
          Workspace
        </p>

        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.end}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`
              }
            >
              <Icon size={19} className="shrink-0" />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      {/* Sidebar footer */}
      <div className="border-t border-slate-200 p-4">
        <div className="mb-4 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
            {initials}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-800">
              {user?.fullName || "CivicFix User"}
            </p>
            <p className="truncate text-xs text-slate-500">
              {user?.email || ""}
            </p>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
        >
          <LogOut size={19} />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar overlay */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            className="absolute inset-0 bg-slate-950/40"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation overlay"
          />

          <aside className="absolute inset-y-0 left-0 w-[min(85%,300px)] bg-white shadow-2xl">
            <SidebarContent mobile />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="min-h-screen lg:pl-64">
        {/* Top header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:h-20 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
              aria-label="Open navigation"
            >
              <Menu size={23} />
            </button>

            <div>
              <p className="text-xs font-medium text-slate-400">
                CivicFix Workspace
              </p>
              <h2 className="text-sm font-bold text-slate-900 sm:text-base">
                {config.dashboard}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user?.fullName || "User"}
              </p>
              <p className="text-xs text-slate-500">{config.label}</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-700">
              {initials}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 pb-28 sm:px-6 sm:py-8 lg:px-8 lg:pb-8">
          {children}
        </main>

        {/* Mobile bottom navigation */}
        <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 bg-white px-2 py-3 lg:hidden">
          <div className="mx-auto flex max-w-lg items-center justify-around">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1 text-[10px] font-semibold ${
                      isActive ? "text-emerald-600" : "text-slate-400"
                    }`
                  }
                >
                  <Icon size={21} />
                  <span className="max-w-full truncate">
                    {item.name}
                  </span>
                </NavLink>
              );
            })}

            <button
              onClick={handleLogout}
              className="flex min-w-0 flex-1 flex-col items-center gap-1 rounded-xl px-1 py-1 text-[10px] font-semibold text-red-500"
            >
              <LogOut size={21} />
              Sign out
            </button>
          </div>
        </nav>
      </div>
    </div>
  );
};

export default DashboardLayout;
