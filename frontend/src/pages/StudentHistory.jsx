import { useEffect, useState } from "react";
import { api } from "../api";
import { Empty, Loading, Title } from "../components/UI";

export default function StudentHistory() {
  const [rows, setRows] = useState(null);
  const [subject, setSubject] = useState("");
  useEffect(() => { api("/student/history").then(setRows); }, []);
  if (!rows) return <Loading />;
  const names = [...new Set(rows.map((r) => r.subject))];
  const shown = subject ? rows.filter((r) => r.subject === subject) : rows;

  return (
    <>
      <Title>Attendance history</Title>
      <select className="input max-w-xs mb-4" value={subject} onChange={(e) => setSubject(e.target.value)}>
        <option value="">All subjects</option>
        {names.map((n) => <option key={n}>{n}</option>)}
      </select>
      <div className="card p-0 overflow-x-auto">
        <table className="w-full">
          <thead><tr><th className="th">Date</th><th className="th">Subject</th><th className="th">Status</th></tr></thead>
          <tbody>
            {shown.map((r, i) => (
              <tr key={i}><td className="td">{r.date}</td><td className="td">{r.subject}</td>
                <td className="td"><span className={`rounded-full px-2 py-0.5 text-xs font-medium ${r.status === "present" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>{r.status}</span></td></tr>
            ))}
          </tbody>
        </table>
        {!shown.length && <Empty>No attendance records yet.</Empty>}
      </div>
    </>
  );
}
