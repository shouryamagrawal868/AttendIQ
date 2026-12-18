import { Navigate, Route, Routes } from "react-router-dom";
import { homeFor, useAuth } from "./auth";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import AdminDashboard from "./pages/AdminDashboard";
import ManageUsers from "./pages/ManageUsers";
import ManageSubjects from "./pages/ManageSubjects";
import Analytics from "./pages/Analytics";
import TeacherDashboard from "./pages/TeacherDashboard";
import MarkAttendance from "./pages/MarkAttendance";
import TeacherRecords from "./pages/TeacherRecords";
import TeacherReport from "./pages/TeacherReport";
import StudentDashboard from "./pages/StudentDashboard";
import StudentHistory from "./pages/StudentHistory";

// Only lets the listed roles in; everyone else is sent to their own home page.
function Guard({ roles, children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to={homeFor(user.role)} replace />;
  return children;
}

export default function App() {
  const { user } = useAuth();
  const wrap = (roles, el) => <Guard roles={roles}>{el}</Guard>;
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={homeFor(user.role)} replace /> : <Login />} />
      <Route element={<Layout />}>
        <Route path="/admin" element={wrap(["admin"], <AdminDashboard />)} />
        <Route path="/admin/students" element={wrap(["admin"], <ManageUsers role="student" />)} />
        <Route path="/admin/teachers" element={wrap(["admin"], <ManageUsers role="teacher" />)} />
        <Route path="/admin/subjects" element={wrap(["admin"], <ManageSubjects />)} />
        <Route path="/analytics" element={wrap(["admin", "teacher"], <Analytics />)} />
        <Route path="/teacher" element={wrap(["teacher"], <TeacherDashboard />)} />
        <Route path="/teacher/mark" element={wrap(["teacher"], <MarkAttendance />)} />
        <Route path="/teacher/records" element={wrap(["teacher"], <TeacherRecords />)} />
        <Route path="/teacher/report" element={wrap(["teacher"], <TeacherReport />)} />
        <Route path="/student" element={wrap(["student"], <StudentDashboard />)} />
        <Route path="/student/history" element={wrap(["student"], <StudentHistory />)} />
      </Route>
      <Route path="*" element={<Navigate to={user ? homeFor(user.role) : "/login"} replace />} />
    </Routes>
  );
}
