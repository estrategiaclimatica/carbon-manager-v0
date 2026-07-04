import { listarRegistros } from './registroService';
import { agruparPorAlcance, agruparPorFuente, agruparPorSede, agruparPorMes } from '../utils/calcularEmisiones';

// Servicio de reportes/dashboard: reutiliza listarRegistros y agrega
// los resultados en memoria (suficiente para el volumen del MVP).

export async function obtenerDatosReporte({ empresaId, anio, mesInicio, mesFin, sedeId }) {
  const registros = await listarRegistros({ empresaId, anio, sedeId });

  const filtrados = registros.filter((r) => {
    if (mesInicio && r.periodo_mes < mesInicio) return false;
    if (mesFin && r.periodo_mes > mesFin) return false;
    return true;
  });

  const validados = filtrados.filter((r) => r.estado === 'validado' || r.estado === 'incluido_reporte');

  const totalTco2e = validados.reduce(
    (acc, r) => acc + (r.resultados_emisiones?.[0]?.emisiones_tco2e ?? 0),
    0
  );

  return {
    registros: filtrados,
    validados,
    totalTco2e,
    porAlcance: agruparPorAlcance(validados),
    porFuente: agruparPorFuente(validados),
    porSede: agruparPorSede(validados),
    porMes: agruparPorMes(validados),
  };
}
