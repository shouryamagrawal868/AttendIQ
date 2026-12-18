import { useEffect, useState } from "react";
import { api } from "../api";
import { PresentAbsentPie, SubjectBar } from "../components/Charts";
import { Loading, Pct, THRESHOLD, Title } from "../components/UI";

export default function StudentDashboard() {
  const [d, setD] = useState(null);
  useEffect(() => { api("/student/summary").then(setD); }, []);
  if (!d) return <Loading />;
  const low = d.subjects.filter((s) => s.total > 0 && s.percentage < THRESHOLD);

  return (
    <>
      <Title>My attendance</Title>
      {low.length > 0 && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 text-red-800 px-4 py-3 text-sm">
          <b>Low attendance warning.</b> You are below {THRESHOLD}% in: {low.map((s) => `${s.name} (${s.percentage}%)`).join(", ")}.
        </div>
      )}
      <div className="card mb-4 flex items-center justify-between">
        <span className="text-slate-600">Overall attendance</span><span className="text-3xl font-semibold"><Pct value={d.overall} /></span>
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {d.subjects.map((s) => (
          <div key={s.id} className={`card border-l-4 ${s.percentage >= THRESHOLD ? "border-l-green-500" : "border-l-red-500"}`}>
            <div className="text-sm text-slate-500">{s.name}</div>
            <div className={`text-2xl font-semibold ${s.percentage >= THRESHOLD ? "text-green-600" : "text-red-600"}`}>{s.percentage}%</div>
            <div className="text-xs text-slate-500">{s.present} of {s.total} classes</div>
          </div>
        ))}
      </div>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card"><h2 className="font-medium mb-2">Subject-wise</h2><SubjectBar data={d.subjects.map((s) => ({ subject: s.name, code: s.code, percentage: s.percentage }))} /></div>
        <div className="card"><h2 className="font-medium mb-2">Present vs absent</h2><PresentAbsentPie present={d.present} absent={d.absent} /></div>
      </div>
    </>
  );
}
