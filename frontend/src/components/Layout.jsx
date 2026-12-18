import { useState } from "react";
import { NavLink, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../auth";

// Sidebar links for each role
const NAV = {
  admin: [["/admin", "Dashboard"], ["/admin/students", "Students"], ["/admin/teachers", "Teachers"],
          ["/admin/subjects", "Subjects"], ["/analytics", "Analytics"]],
  teacher: [["/teacher", "Dashboard"], ["/teacher/mark", "Mark attendance"], ["/teacher/records", "Past records"],
            ["/teacher/report", "Subject report"], ["/analytics", "Analytics"]],
  student: [["/student", "Dashboard"], ["/student/history", "My history"]],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false); // mobile sidebar
  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className={`fixed md:static inset-y-0 left-0 z-30 w-60 bg-blue-700 text-white flex flex-col transition-transform
        ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}>
        <div className="px-5 py-5 text-xl font-bold">AttendIQ</div>
        <nav className="flex-1 px-3 space-y-1">
          {NAV[user.role].map(([to, label]) => (
            <NavLink key={to} to={to} end onClick={() => setOpen(false)}
              className={({ isActive }) => `block rounded-md px-3 py-2 text-sm ${isActive ? "bg-white text-blue-700 font-medium" : "hover:bg-blue-600"}`}>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="p-4 border-t border-blue-600 text-sm">
          <div className="font-medium truncate">{user.name}</div>
          <div className="text-blue-200 capitalize mb-2">{user.role}</div>
          <button onClick={logout} className="w-full rounded-md bg-blue-800 py-2 hover:bg-blue-900">Log out</button>
        </div>
      </aside>
      {open && <div className="fixed inset-0 bg-black/30 z-20 md:hidden" onClick={() => setOpen(false)} />}
      <div className="flex-1 min-w-0">
        <header className="md:hidden flex items-center gap-3 bg-white border-b px-4 py-3">
          <button onClick={() => setOpen(true)} className="text-2xl leading-none" aria-label="Open menu">☰</button>
          <span className="font-bold text-blue-700">AttendIQ</span>
        </header>
        <main className="p-4 md:p-8 max-w-6xl"><Outlet /></main>
      </div>
    </div>
  );
}
