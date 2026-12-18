import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, downloadCsv } from "../api";
import { PresentAbsentPie, SubjectBar } from "../components/Charts";
import { Empty, Loading, Pct, Title } from "../components/UI";

// Used by admin (all subjects) and teacher (own subjects)
export default function Analytics() {
  const [d, setD] = useState(null);
  useEffect(() => { api("/analytics/overview").then(setD); }, []);
  if (!d) return <Loading />;

  const exportCsv = () => downloadCsv().then(() => toast.success("Report downloaded")).catch((e) => toast.error(e.message));

  return (
    <>
      <Title action={<button className="btn-primary" onClick={exportCsv}>Export CSV</button>}>Analytics</Title>
      <div className="grid lg:grid-cols-2 gap-4">
        <div className="card"><h2 className="font-medium mb-2">Subject-wise attendance</h2><SubjectBar data={d.subject_wise} /></div>
        <div className="card"><h2 className="font-medium mb-2">Present vs absent</h2><PresentAbsentPie present={d.present} absent={d.absent} /></div>
      </div>
      <div className="card p-0 mt-4 overflow-x-auto">
        <h2 className="font-medium p-4">Defaulters (below 75%) — {d.defaulters.length} students</h2>
        <table className="w-full">
          <thead><tr><th className="th">Roll no</th><th className="th">Name</th><th className="th">Classes attended</th><th className="th">Attendance</th></tr></thead>
          <tbody>
            {d.defaulters.map((s) => (
              <tr key={s.id}><td className="td">{s.roll_no}</td><td className="td">{s.name}</td>
                <td className="td">{s.present} / {s.total}</td><td className="td"><Pct value={s.percentage} /></td></tr>
            ))}
          </tbody>
        </table>
        {!d.defaulters.length && <Empty>No defaulters. Everyone is at 75% or above.</Empty>}
      </div>
    </>
  );
}
