// Funciones de formato reutilizables en toda la app.

export function formatNumber(value, decimals = 2) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return Number(value).toLocaleString('es-BO', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatTco2e(value) {
  return `${formatNumber(value, 3)} tCO₂e`;
}

export function formatKgco2e(value) {
  return `${formatNumber(value, 2)} kgCO₂e`;
}

const NOMBRES_MES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

export function nombreMes(mes) {
  return NOMBRES_MES[Number(mes) - 1] ?? '—';
}

export function formatFecha(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-BO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

const ESTADO_LABEL = {
  borrador: 'Borrador',
  pendiente_revision: 'Pendiente de revisión',
  observado: 'Observado',
  validado: 'Validado',
  incluido_reporte: 'Incluido en reporte',
};

export function formatEstadoRegistro(estado) {
  return ESTADO_LABEL[estado] ?? estado;
}
