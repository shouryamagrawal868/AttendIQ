// One small wrapper around fetch(): adds the JWT header and turns errors into Error objects.
const BASE = import.meta.env.VITE_API_URL || "/api";

export async function api(path, { method = "GET", body, blob } = {}) {
  const token = localStorage.getItem("token");
  const res = await fetch(BASE + path, {
    method,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401 && !path.startsWith("/auth/login")) {
    localStorage.clear();            // token expired -> back to login
    window.location.href = "/login";
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    // FastAPI sends a string for our errors, or a list for validation errors
    const msg = Array.isArray(err.detail) ? err.detail.map((d) => d.msg).join(", ") : err.detail;
    throw new Error(msg || "Something went wrong");
  }
  return blob ? res.blob() : res.json();
}

// Download the CSV report (needs the token, so a plain <a href> would not work)
export async function downloadCsv() {
  const file = await api("/analytics/export", { blob: true });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = "attendance_report.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}
