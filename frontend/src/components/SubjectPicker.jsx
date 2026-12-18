import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api";

// Dropdown of the teacher's subjects; keeps the choice in the URL (?subject=...)
export function useSubjects() {
  const [subjects, setSubjects] = useState([]);
  const [params, setParams] = useSearchParams();
  useEffect(() => {
    api("/teacher/subjects").then((list) => {
      setSubjects(list);
      if (!params.get("subject") && list.length) setParams({ ...Object.fromEntries(params), subject: list[0].id }, { replace: true });
    });
  }, []);
  return { subjects, params, setParams, subject: params.get("subject") };
}

export function SubjectSelect({ subjects, value, onChange }) {
  return (
    <select className="input max-w-xs" value={value || ""} onChange={(e) => onChange(e.target.value)}>
      {subjects.map((s) => <option key={s.id} value={s.id}>{s.code} – {s.name}</option>)}
    </select>
  );
}
