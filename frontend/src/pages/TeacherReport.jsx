import { useEffect, useState } from "react";
import { api } from "../api";
import { SubjectSelect, useSubjects } from "../components/SubjectPicker";
import { Loading, Pct, Title } from "../components/UI";

// Each student's attendance % for one subject; students below 75% are highlighted.
export default function TeacherReport() {
  const { subjects, setParams, subject } = useSubjects();
  const [rows, setRows] = useState(null);
  useEffect(() => {
    if (!subject) return;
    setRows(null);
    api(`/teacher/report/${subject}`).then(setRows);
  }, [subject]);

  return (
    <>
      <Title>Subject report</Title>
      <div className="mb-4"><SubjectSelect subjects={subjects} value={subject} onChange={(v) => setParams({ subject: v })} /></div>
      {!rows ? <Loading /> : (
        <div className="card p-0 overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="th">Roll no</th><th className="th">Student</th><th className="th">Attended</th><th className="th">Attendance</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className={r.low ? "bg-red-50" : ""}>
                  <td className="td">{r.roll_no}</td><td className="td">{r.name}</td>
                  <td className="td">{r.present} / {r.total}</td><td className="td"><Pct value={r.percentage} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
