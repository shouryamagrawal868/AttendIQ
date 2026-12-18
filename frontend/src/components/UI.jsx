// Tiny shared UI pieces.
export const THRESHOLD = 75;

export const Title = ({ children, action }) => (
  <div className="flex items-center justify-between mb-5 gap-3 flex-wrap">
    <h1 className="text-2xl font-semibold text-slate-800">{children}</h1>{action}
  </div>
);

export const Stat = ({ label, value }) => (
  <div className="card">
    <div className="text-sm text-slate-500">{label}</div>
    <div className="text-3xl font-semibold text-blue-700 mt-1">{value}</div>
  </div>
);

// Green badge at 75% or more, red below
export const Pct = ({ value }) => (
  <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-medium ${value >= THRESHOLD ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
    {value}%
  </span>
);

export const Loading = () => <p className="text-slate-500">Loading…</p>;
export const Empty = ({ children }) => <p className="text-slate-500 text-sm py-6 text-center">{children}</p>;
