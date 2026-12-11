export default function FormField({ id, label, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-forest">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-ink/60">{hint}</p>}
      {error && <p className="mt-1 text-sm text-red-700" role="alert">{error}</p>}
    </div>
  );
}
export const inputCls = "mt-1 w-full rounded-xl border border-forest/20 bg-white px-3 py-2.5 text-base";
export const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
export const pwOk = (p) => p.length >= 8 && /[A-Za-z]/.test(p) && /\d/.test(p);
