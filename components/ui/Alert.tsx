export function Alert({
  kind = "info",
  children,
}: {
  kind?: "info" | "error" | "success" | "warn";
  children: React.ReactNode;
}) {
  const styles = {
    info: "bg-brand-50 text-brand-800 border-brand-100",
    error: "bg-rose-50 text-rose-700 border-rose-100",
    success: "bg-emerald-50 text-emerald-700 border-emerald-100",
    warn: "bg-amber-50 text-amber-800 border-amber-100",
  }[kind];
  return (
    <div className={`rounded-xl border px-3.5 py-2.5 text-sm leading-6 ${styles}`} role="status">
      {children}
    </div>
  );
}
