import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../api";
import { Empty, Loading, Title } from "../components/UI";

export default function ManageSubjects() {
  const [list, setList] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [editing, setEditing] = useState(null);

  const load = () => api("/admin/subjects").then(setList);
  useEffect(() => { load(); api("/admin/users?role=teacher").then(setTeachers); }, []);

  async function remove(s) {
    if (!window.confirm(`Delete ${s.name} and all its attendance records?`)) return;
    try { await api(`/admin/subjects/${s.id}`, { method: "DELETE" }); toast.success("Deleted"); load(); }
    catch (e) { toast.error(e.message); }
  }

  return (
    <>
      <Title action={<button className="btn-primary" onClick={() => setEditing({})}>Add subject</button>}>Subjects</Title>
      {!list ? <Loading /> : (
        <div className="card p-0 overflow-x-auto">
          <table className="w-full">
            <thead><tr><th className="th">Code</th><th className="th">Subject</th><th className="th">Assigned teacher</th><th className="th" /></tr></thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id}>
                  <td className="td">{s.code}</td><td className="td">{s.name}</td>
                  <td className="td">{s.teacher_name || <span className="text-slate-400">Not assigned</span>}</td>
                  <td className="td text-right space-x-2 whitespace-nowrap">
                    <button className="btn-light" onClick={() => setEditing(s)}>Edit</button>
                    <button className="btn-danger" onClick={() => remove(s)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <Empty>No subjects yet.</Empty>}
        </div>
      )}
      {editing && <SubjectForm subject={editing} teachers={teachers} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
    </>
  );
}

function SubjectForm({ subject, teachers, onClose, onSaved }) {
  const isNew = !subject.id;
  const [f, setF] = useState({ name: subject.name || "", code: subject.code || "", teacher_id: subject.teacher_id || "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (f.name.trim().length < 2) return toast.error("Subject name must be at least 2 characters");
    if (f.code.trim().length < 2) return toast.error("Subject code must be at least 2 characters");
    const body = { name: f.name.trim(), code: f.code.trim(), teacher_id: f.teacher_id || null };
    try {
      await api(isNew ? "/admin/subjects" : `/admin/subjects/${subject.id}`, { method: isNew ? "POST" : "PUT", body });
      toast.success(isNew ? "Subject added" : "Subject saved");
      onSaved();
    } catch (err) { toast.error(err.message); }
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-40 flex items-center justify-center p-4">
      <form onSubmit={submit} noValidate className="card w-full max-w-md space-y-3">
        <h2 className="text-lg font-semibold">{isNew ? "Add" : "Edit"} subject</h2>
        <input className="input" placeholder="Subject name" value={f.name} onChange={set("name")} />
        <input className="input" placeholder="Code (e.g. CS205)" value={f.code} onChange={set("code")} />
        <select className="input" value={f.teacher_id} onChange={set("teacher_id")}>
          <option value="">Not assigned</option>
          {teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-light" onClick={onClose}>Cancel</button>
          <button className="btn-primary">Save</button>
        </div>
      </form>
    </div>
  );
}
