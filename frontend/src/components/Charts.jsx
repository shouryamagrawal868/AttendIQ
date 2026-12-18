import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

// Bar chart: attendance % per subject (green >= 75, red below), dashed line at 75
export function SubjectBar({ data }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="code" />
        <YAxis domain={[0, 100]} unit="%" />
        <Tooltip formatter={(v) => `${v}%`} labelFormatter={(c) => data.find((d) => d.code === c)?.subject} />
        <ReferenceLine y={75} stroke="#64748b" strokeDasharray="4 4" />
        <Bar dataKey="percentage" name="Attendance" radius={[4, 4, 0, 0]}>
          {data.map((d) => <Cell key={d.code} fill={d.percentage >= 75 ? "#16a34a" : "#dc2626"} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// Pie chart: present vs absent
export function PresentAbsentPie({ present, absent }) {
  const data = [{ name: "Present", value: present }, { name: "Absent", value: absent }];
  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie data={data} dataKey="value" nameKey="name" outerRadius={90} label>
          <Cell fill="#2563eb" /><Cell fill="#f87171" />
        </Pie>
        <Tooltip /><Legend />
      </PieChart>
    </ResponsiveContainer>
  );
}
