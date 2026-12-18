import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../api";
import { SubjectSelect, useSubjects } from "../components/SubjectPicker";
import { Empty, Loading, Title } from "../components/UI";

const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD in local time

// Mark attendance for today, or pick a past date to view/edit it.
export default function MarkAttendance() {
  const { subjects, params, setParams, subject } = useSubjects();
  const date = params.get("date") || today();
  const [rows, setRows] = useState(null);
  const [marked, setMarked] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!subject) return;
    setRows(null);
    api(`/teacher/attendance?subject_id=${subject}&date=${date}`)
      .then((d) => { setRows(d.students); setMarked(d.marked); })
      .catch((e) => toast.error(e.message));
  }, [subject, date]);

  const setStatus = (id, status) => setRows(rows.map((r) => (r.id === id ? { ...r, status } : r)));
  const markAll = () => setRows(rows.map((r) => ({ ...r, status: "present" })));

  async function save() {
    setSaving(true);
    try {
      await api("/teacher/attendance", { method: "POST", body: { subject_id: subject, date, records: rows.map((r) => ({ student_id: r.id, status: r.status })) } });
      toast.success("Attendance saved");
      setMarked(true);
    } catch (e) { toast.error(e.message); } finally { setSaving(false); }
  }

  const absent = rows ? rows.filter((r) => r.status === "absent").length : 0;
  return (
    <>
      <Title>Mark attendance</Title>
      <div className="flex flex-wrap gap-3 mb-4">
        <SubjectSelect subjects={subjects} value={subject} onChange={(v) => setParams({ subject: v, date })} />
        <input type="date" className="input max-w-[11rem]" value={date} max={today()}
          onChange={(e) => e.target.value && setParams({ subject, date: e.target.value })} />
        <button className="btn-light" onClick={markAll} disabled={!rows}>Mark all present</button>
      </div>
      {marked && <p className="mb-3 rounded-md bg-blue-50 text-blue-700 text-sm px-3 py-2">Attendance already exists for this date. Saving will update it.</p>}
      {!subject ? <Empty>No subjects are assigned to you.</Empty> : !rows ? <Loading /> : (
        <div className="card p-0 overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="th">Roll no</th><th className="th">Student</th><th className="th">Status</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="td">{r.roll_no}</td><td className="td">{r.name}</td>
                  <td className="td">
                    <div className="inline-flex rounded-md overflow-hidden border border-slate-200 text-sm">
                      <button onClick={() => setStatus(r.id, "present")} className={`px-3 py-1 ${r.status === "present" ? "bg-green-600 text-white" : "bg-white"}`}>Present</button>
                      <button onClick={() => setStatus(r.id, "absent")} className={`px-3 py-1 ${r.status === "absent" ? "bg-red-600 text-white" : "bg-white"}`}>Absent</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between p-4 border-t">
            <span className="text-sm text-slate-600">{rows.length - absent} present · {absent} absent</span>
            <button className="btn-primary" onClick={save} disabled={saving}>{saving ? "Saving…" : "Save attendance"}</button>
          </div>
        </div>
      )}
    </>
  );
}
