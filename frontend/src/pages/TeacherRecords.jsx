import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { SubjectSelect, useSubjects } from "../components/SubjectPicker";
import { Empty, Loading, Pct, Title } from "../components/UI";

// Every date that has attendance; "Edit" opens that date in the Mark page.
export default function TeacherRecords() {
  const { subjects, setParams, subject } = useSubjects();
  const [days, setDays] = useState(null);
  useEffect(() => {
    if (!subject) return;
    setDays(null);
    api(`/teacher/history?subject_id=${subject}`).then(setDays);
  }, [subject]);

  return (
    <>
      <Title>Past records</Title>
      <div className="mb-4"><SubjectSelect subjects={subjects} value={subject} onChange={(v) => setParams({ subject: v })} /></div>
      {!days ? <Loading /> : (
        <div className="card p-0 overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="th">Date</th><th className="th">Present</th><th className="th">Absent</th><th className="th">Class attendance</th><th className="th" /></tr></thead>
            <tbody>
              {days.map((d) => (
                <tr key={d.date}>
                  <td className="td">{d.date}</td><td className="td">{d.present}</td><td className="td">{d.absent}</td>
                  <td className="td"><Pct value={Math.round((d.present * 1000) / (d.present + d.absent)) / 10} /></td>
                  <td className="td text-right"><Link className="btn-light" to={`/teacher/mark?subject=${subject}&date=${d.date}`}>View / edit</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!days.length && <Empty>No attendance has been marked for this subject yet.</Empty>}
        </div>
      )}
    </>
  );
}
