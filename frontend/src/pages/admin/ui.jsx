export const box = "mt-1 w-full rounded-xl border border-forest/20 bg-white px-3 py-2 text-sm";

export function Lbl({ label, children, className = "" }) {
  return <label className={`block text-sm font-semibold text-forest ${className}`}>{label}{children}</label>;
}

export function Notice({ n }) {
  if (!n) return null;
  return <p role="status" className={`mb-4 rounded-xl p-3 text-sm ${n.ok ? "bg-emerald/10 text-forest" : "bg-red-50 text-red-800"}`}>{n.text}</p>;
}

export function Checks({ options, value, onChange }) {
  const toggle = (k) => onChange(value.includes(k) ? value.filter((x) => x !== k) : [...value, k]);
  return (
    <div className="mt-1 flex flex-wrap gap-2">
      {options.map((o) => (
        <label key={o} className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold ${value.includes(o) ? "border-forest bg-forest text-white" : "border-forest/25 text-forest"}`}>
          <input type="checkbox" className="sr-only" checked={value.includes(o)} onChange={() => toggle(o)} /> {o}
        </label>
      ))}
    </div>
  );
}
