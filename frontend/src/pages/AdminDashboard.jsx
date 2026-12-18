import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { Loading, Pct, Stat, Title } from "../components/UI";

export default function AdminDashboard() {
  const [s, setS] = useState(null);
  useEffect(() => { api("/admin/stats").then(setS); }, []);
  if (!s) return <Loading />;
  return (
    <>
      <Title>Admin dashboard</Title>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Stat label="Students" value={s.students} />
        <Stat label="Teachers" value={s.teachers} />
        <Stat label="Subjects" value={s.subjects} />
        <div className="card">
          <div className="text-sm text-slate-500">Overall attendance</div>
          <div className="mt-2"><Pct value={s.overall_attendance} /></div>
        </div>
      </div>
      <p className="mt-6 text-sm text-slate-600">
        See charts and the defaulter list in <Link className="text-blue-600 underline" to="/analytics">Analytics</Link>.
      </p>
    </>
  );
}
