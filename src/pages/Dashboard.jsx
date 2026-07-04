import { useEffect, useMemo, useState } from 'react';
import { useEmpresaActual } from '../hooks/useEmpresaActual';
import { obtenerDatosReporte } from '../services/reporteService';
import { listarSedes } from '../services/sedeService';
import { formatNumber, formatTco2e } from '../utils/formatters';
import { topFuentes } from '../utils/calcularEmisiones';
import KpiCard from '../components/dashboard/KpiCard';
import Card from '../components/ui/Card';
import Select from '../components/ui/Select';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import EmisionesPorAlcanceChart from '../components/dashboard/EmisionesPorAlcanceChart';
import EmisionesPorFuenteChart from '../components/dashboard/EmisionesPorFuenteChart';
import EmisionesPorSedeChart from '../components/dashboard/EmisionesPorSedeChart';
import EvolucionMensualChart from '../components/dashboard/EvolucionMensualChart';
import DistribucionAlcanceChart from '../components/dashboard/DistribucionAlcanceChart';

const ANIOS = [2024, 2025, 2026, 2027];

export default function Dashboard() {
  const { empresaActivaId } = useEmpresaActual();
  const [anio, setAnio] = useState(2026);
  const [sedeId, setSedeId] = useState('');
  const [sedes, setSedes] = useState([]);
  const [datos, setDatos] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!empresaActivaId) return;
    listarSedes(empresaActivaId).then(setSedes).catch(() => setSedes([]));
  }, [empresaActivaId]);

  useEffect(() => {
    if (!empresaActivaId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    obtenerDatosReporte({ empresaId: empresaActivaId, anio, sedeId: sedeId || undefined })
      .then(setDatos)
      .finally(() => setLoading(false));
  }, [empresaActivaId, anio, sedeId]);

  const kpis = useMemo(() => {
    if (!datos) return null;
    const { registros, porAlcance, porFuente, porSede } = datos;
    const pendientes = registros.filter((r) => r.estado === 'pendiente_revision').length;
    const observados = registros.filter((r) => r.estado === 'observado').length;
    const validados = registros.filter((r) => r.estado === 'validado' || r.estado === 'incluido_reporte').length;
    const principalFuente = porFuente[0]?.fuente ?? '—';
    const sedeTop = [...porSede].sort((a, b) => b.tco2e - a.tco2e)[0]?.sede ?? '—';
    return {
      total: datos.totalTco2e,
      alcance1: porAlcance[0]?.tco2e ?? 0,
      alcance2: porAlcance[1]?.tco2e ?? 0,
      alcance3: porAlcance[2]?.tco2e ?? 0,
      principalFuente,
      sedeTop,
      totalRegistros: registros.length,
      pendientes,
      observados,
      validados,
    };
  }, [datos]);

  if (!empresaActivaId) {
    return (
      <EmptyState
        title="No tienes una empresa activa seleccionada"
        description="Selecciona una empresa desde el encabezado para ver su dashboard de emisiones."
      />
    );
  }

  if (loading) return <LoadingSpinner label="Calculando huella de carbono…" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-ec-dark">Dashboard de emisiones</h1>
          <p className="text-sm text-ec-slate/60">Huella de carbono organizacional por alcance, fuente y sede.</p>
        </div>
        <div className="flex gap-3">
          <Select
            value={anio}
            onChange={(e) => setAnio(Number(e.target.value))}
            options={ANIOS.map((a) => ({ value: a, label: String(a) }))}
          />
          <Select
            value={sedeId}
            onChange={(e) => setSedeId(e.target.value)}
            placeholder="Todas las sedes"
            options={sedes.map((s) => ({ value: s.id, label: s.nombre }))}
          />
        </div>
      </div>

      {kpis && kpis.totalRegistros === 0 ? (
        <EmptyState
          title="Aún no hay registros para este periodo"
          description="Carga consumos mensuales desde la sección Registros para ver resultados aquí."
        />
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KpiCard label="Emisiones totales" value={formatTco2e(kpis.total)} accent sublabel={`Año ${anio}`} />
            <KpiCard label="Alcance 1" value={formatTco2e(kpis.alcance1)} />
            <KpiCard label="Alcance 2" value={formatTco2e(kpis.alcance2)} />
            <KpiCard label="Alcance 3" value={formatTco2e(kpis.alcance3)} />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <KpiCard label="Principal fuente" value={kpis.principalFuente} />
            <KpiCard label="Sede con mayores emisiones" value={kpis.sedeTop} />
            <KpiCard label="Registros pendientes" value={formatNumber(kpis.pendientes, 0)} sublabel="de revisión" />
            <KpiCard label="Registros observados" value={formatNumber(kpis.observados, 0)} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card title="Emisiones por alcance">
              <EmisionesPorAlcanceChart data={datos.porAlcance} />
            </Card>
            <Card title="Distribución porcentual por alcance">
              <DistribucionAlcanceChart data={datos.porAlcance} />
            </Card>
            <Card title="Top 5 fuentes de emisión">
              <EmisionesPorFuenteChart data={topFuentes(datos.validados, 5)} />
            </Card>
            <Card title="Emisiones por sede">
              <EmisionesPorSedeChart data={datos.porSede} />
            </Card>
            <Card title="Evolución mensual de emisiones" className="lg:col-span-2">
              <EvolucionMensualChart data={datos.porMes} />
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
