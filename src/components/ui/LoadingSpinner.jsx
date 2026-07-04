export default function LoadingSpinner({ label = 'Cargando…' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-ec-slate/60 text-sm">
      <span className="h-4 w-4 rounded-full border-2 border-ec-emerald border-t-transparent animate-spin" />
      {label}
    </div>
  );
}
