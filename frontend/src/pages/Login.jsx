import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { homeFor, useAuth } from "../auth";

const DEMOS = [
  ["Admin", "admin@demo.com", "Admin@123"],
  ["Teacher", "teacher@demo.com", "Teacher@123"],
  ["Student", "student@demo.com", "Student@123"],
];

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    // Simple client-side validation before calling the API
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) return toast.error("Enter a valid email address");
    if (!form.password) return toast.error("Enter your password");
    setBusy(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome, ${user.name}`);
      navigate(homeFor(user.role));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50 p-4">
      <div className="w-full max-w-md">
        <h1 className="text-3xl font-bold text-blue-700 text-center">AttendIQ</h1>
        <p className="text-center text-slate-500 mb-6">Student Attendance Management System</p>
        <form onSubmit={submit} className="card space-y-4" noValidate>
          <div>
            <label className="text-sm font-medium">Email</label>
            <input className="input mt-1" type="email" value={form.email} autoComplete="username"
              onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          <div>
            <label className="text-sm font-medium">Password</label>
            <input className="input mt-1" type="password" value={form.password} autoComplete="current-password"
              onChange={(e) => setForm({ ...form, password: e.target.value })} />
          </div>
          <button className="btn-primary w-full" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        </form>
        <div className="card mt-4">
          <p className="text-sm font-medium mb-2">Demo logins (click to fill)</p>
          {DEMOS.map(([role, email, password]) => (
            <button key={role} type="button" onClick={() => setForm({ email, password })}
              className="w-full text-left text-sm rounded-md px-3 py-2 hover:bg-blue-50 flex justify-between">
              <span className="font-medium">{role}</span><span className="text-slate-500">{email} / {password}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
