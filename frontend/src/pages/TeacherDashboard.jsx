import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { Empty, Loading, Pct, Title } from "../components/UI";

export default function TeacherDashboard() {
  const [subjects, setSubjects] = useState(null);
  useEffect(() => { api("/teacher/subjects").then(setSubjects); }, []);
  if (!subjects) return <Loading />;
  return (
    <>
      <Title>My subjects</Title>
      {!subjects.length && <Empty>No subjects are assigned to you yet. Ask the admin to assign one.</Empty>}
      <div className="grid sm:grid-cols-2 gap-4">
        {subjects.map((s) => (
          <div key={s.id} className="card">
            <div className="text-xs text-slate-500">{s.code}</div>
            <div className="text-lg font-semibold">{s.name}</div>
            <div className="text-sm text-slate-600 my-2">{s.students} students · average <Pct value={s.average} /></div>
            <div className="flex gap-2 mt-3">
              <Link className="btn-primary" to={`/teacher/mark?subject=${s.id}`}>Mark attendance</Link>
              <Link className="btn-light" to={`/teacher/report?subject=${s.id}`}>Report</Link>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
