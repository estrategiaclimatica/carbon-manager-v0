const ESTILOS = {
  borrador: 'bg-slate-100 text-slate-600',
  pendiente_revision: 'bg-amber-100 text-amber-700',
  observado: 'bg-red-100 text-red-700',
  validado: 'bg-ec-emerald100 text-ec-dark',
  incluido_reporte: 'bg-ec-dark text-white',
  activa: 'bg-ec-emerald100 text-ec-dark',
  activo: 'bg-ec-emerald100 text-ec-dark',
  inactiva: 'bg-slate-100 text-slate-500',
  inactivo: 'bg-slate-100 text-slate-500',
};

export default function Badge({ status, children }) {
  const clase = ESTILOS[status] ?? 'bg-slate-100 text-slate-600';
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${clase}`}>
      {children}
    </span>
  );
}
