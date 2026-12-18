import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api } from "../api";
import { Empty, Loading, Title } from "../components/UI";

// One page used for both /admin/students and /admin/teachers (role prop decides)
export default function ManageUsers({ role }) {
  const [list, setList] = useState(null);
  const [editing, setEditing] = useState(null); // null = closed, {} = new, {id,...} = edit
  const label = role === "student" ? "student" : "teacher";

  const load = () => api(`/admin/users?role=${role}`).then(setList);
  useEffect(() => { setList(null); load(); }, [role]);

  async function remove(u) {
    if (!window.confirm(`Delete ${u.name}? ${role === "student" ? "Their attendance records will be removed too." : ""}`)) return;
    try { await api(`/admin/users/${u.id}`, { method: "DELETE" }); toast.success("Deleted"); load(); }
    catch (e) { toast.error(e.message); }
  }

  return (
    <>
      <Title action={<button className="btn-primary" onClick={() => setEditing({})}>Add {label}</button>}>
        {role === "student" ? "Students" : "Teachers"}
      </Title>
      {!list ? <Loading /> : (
        <div className="card p-0 overflow-x-auto">
          <table className="w-full">
            <thead><tr>{role === "student" && <th className="th">Roll no</th>}<th className="th">Name</th><th className="th">Email</th><th className="th" /></tr></thead>
            <tbody>
              {list.map((u) => (
                <tr key={u.id}>
                  {role === "student" && <td className="td">{u.roll_no}</td>}
                  <td className="td">{u.name}</td><td className="td">{u.email}</td>
                  <td className="td text-right space-x-2 whitespace-nowrap">
                    <button className="btn-light" onClick={() => setEditing(u)}>Edit</button>
                    <button className="btn-danger" onClick={() => remove(u)}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <Empty>No {label}s yet. Add one to get started.</Empty>}
        </div>
      )}
      {editing && <UserForm role={role} user={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
    </>
  );
}

function UserForm({ role, user, onClose, onSaved }) {
  const isNew = !user.id;
  const [f, setF] = useState({ name: user.name || "", email: user.email || "", password: "", roll_no: user.roll_no || "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    // Form validation
    if (f.name.trim().length < 2) return toast.error("Name must be at least 2 characters");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) return toast.error("Enter a valid email");
    if (isNew && f.password.length < 6) return toast.error("Password must be at least 6 characters");
    if (!isNew && f.password && f.password.length < 6) return toast.error("New password must be at least 6 characters");
    if (role === "student" && !f.roll_no.trim()) return toast.error("Roll number is required");
    const body = { name: f.name.trim(), email: f.email, role, password: f.password || undefined, roll_no: role === "student" ? f.roll_no.trim() : undefined };
    try {
      await api(isNew ? "/admin/users" : `/admin/users/${user.id}`, { method: isNew ? "POST" : "PUT", body });
      toast.success(isNew ? "Added" : "Saved");
      onSaved();
    } catch (err) { toast.error(err.message); }
  }

  return (
    <div className="fixed inset-0 bg-black/40 z-40 flex items-center justify-center p-4">
      <form onSubmit={submit} noValidate className="card w-full max-w-md space-y-3">
        <h2 className="text-lg font-semibold">{isNew ? "Add" : "Edit"} {role}</h2>
        <input className="input" placeholder="Full name" value={f.name} onChange={set("name")} />
        <input className="input" placeholder="Email" type="email" value={f.email} onChange={set("email")} />
        {role === "student" && <input className="input" placeholder="Roll number (e.g. CS25021)" value={f.roll_no} onChange={set("roll_no")} />}
        <input className="input" type="password" value={f.password} onChange={set("password")}
          placeholder={isNew ? "Password (min 6 characters)" : "New password (leave blank to keep)"} />
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-light" onClick={onClose}>Cancel</button>
          <button className="btn-primary">Save</button>
        </div>
      </form>
    </div>
  );
}
