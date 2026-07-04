// Utilidades de cálculo de emisiones de GEI.
// Fórmula base: Cantidad x Factor de emisión = kgCO2e ; kgCO2e / 1000 = tCO2e

export function calcularEmisiones(cantidad, factor) {
  const emisionesKg = Number(cantidad) * Number(factor);
  const emisionesTon = emisionesKg / 1000;

  return {
    emisiones_kgco2e: Number(emisionesKg.toFixed(4)),
    emisiones_tco2e: Number(emisionesTon.toFixed(6)),
  };
}

function tco2eDe(registro) {
  return registro.resultados_emisiones?.[0]?.emisiones_tco2e ?? 0;
}

// Agrupa una lista de registros (con resultados_emisiones y fuentes_emision
// embebidos, tal como los devuelve registroService.listarRegistros) por
// alcance, sumando toneladas de CO2e.
export function agruparPorAlcance(registros) {
  const acc = { 1: 0, 2: 0, 3: 0 };
  registros.forEach((r) => {
    const alcance = r.fuentes_emision?.alcance;
    if (alcance) acc[alcance] = (acc[alcance] ?? 0) + tco2eDe(r);
  });
  return [
    { alcance: 'Alcance 1', tco2e: Number(acc[1].toFixed(4)) },
    { alcance: 'Alcance 2', tco2e: Number(acc[2].toFixed(4)) },
    { alcance: 'Alcance 3', tco2e: Number(acc[3].toFixed(4)) },
  ];
}

export function agruparPorFuente(registros) {
  const mapa = new Map();
  registros.forEach((r) => {
    const nombre = r.fuentes_emision?.nombre ?? 'Sin fuente';
    mapa.set(nombre, (mapa.get(nombre) ?? 0) + tco2eDe(r));
  });
  return Array.from(mapa.entries())
    .map(([fuente, tco2e]) => ({ fuente, tco2e: Number(tco2e.toFixed(4)) }))
    .sort((a, b) => b.tco2e - a.tco2e);
}

export function agruparPorSede(registros) {
  const mapa = new Map();
  registros.forEach((r) => {
    const nombre = r.sedes?.nombre ?? 'Sin sede';
    mapa.set(nombre, (mapa.get(nombre) ?? 0) + tco2eDe(r));
  });
  return Array.from(mapa.entries())
    .map(([sede, tco2e]) => ({ sede, tco2e: Number(tco2e.toFixed(4)) }))
    .sort((a, b) => b.tco2e - a.tco2e);
}

const NOMBRES_MES = [
  'Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic',
];

export function agruparPorMes(registros) {
  const mapa = new Map();
  registros.forEach((r) => {
    const clave = `${r.periodo_anio}-${String(r.periodo_mes).padStart(2, '0')}`;
    mapa.set(clave, (mapa.get(clave) ?? 0) + tco2eDe(r));
  });
  return Array.from(mapa.entries())
    .map(([clave, tco2e]) => {
      const [anio, mes] = clave.split('-');
      return { periodo: `${NOMBRES_MES[Number(mes) - 1]} ${anio}`, tco2e: Number(tco2e.toFixed(4)), clave };
    })
    .sort((a, b) => a.clave.localeCompare(b.clave));
}

export function topFuentes(registros, n = 5) {
  return agruparPorFuente(registros).slice(0, n);
}
