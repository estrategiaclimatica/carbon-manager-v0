import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { useEmpresaActual } from '../hooks/useEmpresaActual';
import { obtenerDatosReporte } from '../services/reporteService';
import { listarSedes } from '../services/sedeService';
import { formatEstadoRegistro, formatTco2e, nombreMes } from '../utils/formatters';
import { exportarCsv } from '../utils/exportCsv';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Select from '../components/ui/Select';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';

const ANIOS = [2024, 2025, 2026, 2027];
const MESES = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: nombreMes(i + 1) }));

export default function Reportes() {
  const { empresaActivaId, empresaActiva } = useEmpresaActual();
  const [anio, setAnio] = useState(2026);
  const [mesInicio, setMesInicio] = useState(1);
  const [mesFin, setMesFin] = useState(12);
  const [sedeId, setSedeId] = useState('');
  const [sedes, setSedes] = useState([]);
  const [datos, setDatos] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!empresaActivaId) return;
    listarSedes(empresaActivaId).then(setSedes).catch(() => setSedes([]));
  }, [empresaActivaId]);

  useEffect(() => {
    if (!empresaActivaId) { setLoading(false); return; }
    setLoading(true);
    obtenerDatosReporte({ empresaId: empresaActivaId, anio, mesInicio, mesFin, sedeId: sedeId || undefined })
      .then(setDatos)
      .finally(() => setLoading(false));
  }, [empresaActivaId, anio, mesInicio, mesFin, sedeId]);

  function exportarRegistros() {
    exportarCsv(`registros_${empresaActiva?.nombre ?? 'empresa'}_${anio}`, datos.validados, [
      { key: 'periodo_anio', label: 'Año' },
      { key: 'periodo_mes', label: 'Mes' },
      { key: 'cantidad', label: 'Cantidad' },
      { key: 'unidad', label: 'Unidad' },
      { key: 'estado', label: 'Estado' },
    ]);
  }

  function exportarResumenAlcance() {
    exportarCsv(`resumen_alcance_${anio}`, datos.porAlcance, [
      { key: 'alcance', label: 'Alcance' },
      { key: 'tco2e', label: 'tCO2e' },
    ]);
  }

  function exportarResumenFuente() {
    exportarCsv(`resumen_fuente_${anio}`, datos.porFuente, [
      { key: 'fuente', label: 'Fuente' },
      { key: 'tco2e', label: 'tCO2e' },
    ]);
  }

  function exportarResumenSede() {
    exportarCsv(`resumen_sede_${anio}`, datos.porSede, [
      { key: 'sede', label: 'Sede' },
      { key: 'tco2e', label: 'tCO2e' },
    ]);
  }

  const columnsRegistros = [
    { header: 'Periodo', accessorFn: (r) => `${nombreMes(r.periodo_mes)} ${r.periodo_anio}`, id: 'periodo' },
    { header: 'Sede', accessorFn: (r) => r.sedes?.nombre, id: 'sede' },
    { header: 'Fuente', accessorFn: (r) => r.fuentes_emision?.nombre, id: 'fuente' },
    { header: 'Cantidad', accessorFn: (r) => `${r.cantidad} ${r.unidad}`, id: 'cantidad' },
    { header: 'Emisiones', accessorFn: (r) => formatTco2e(r.resultados_emisiones?.[0]?.emisiones_tco2e ?? 0), id: 'emisiones' },
    {
      header: 'Estado',
      accessorKey: 'estado',
      cell: ({ row }) => <Badge status={row.original.estado}>{formatEstadoRegistro(row.original.estado)}</Badge>,
    },
  ];

  if (!empresaActivaId) {
    return <EmptyState title="Selecciona una empresa" description="Elige una empresa activa en el encabezado para ver sus reportes." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-ec-dark">Reportes</h1>
        <p className="text-sm text-ec-slate/60">Resumen ejecutivo de la huella de carbono de {empresaActiva?.nombre}.</p>
      </div>

      <Card>
        <div className="flex flex-wrap gap-3">
          <Select value={anio} onChange={(e) => setAnio(Number(e.target.value))} options={ANIOS.map((a) => ({ value: a, label: String(a) }))} />
          <Select value={mesInicio} onChange={(e) => setMesInicio(Number(e.target.value))} options={MESES} />
          <Select value={mesFin} onChange={(e) => setMesFin(Number(e.target.value))} options={MESES} />
          <Select value={sedeId} onChange={(e) => setSedeId(e.target.value)} placeholder="Todas las sedes" options={sedes.map((s) => ({ value: s.id, label: s.nombre }))} />
        </div>
      </Card>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card><p className="text-xs text-ec-slate/60">Emisiones totales</p><p className="text-2xl font-semibold text-ec-dark mt-1">{formatTco2e(datos.totalTco2e)}</p></Card>
            {datos.porAlcance.map((a) => (
              <Card key={a.alcance}><p className="text-xs text-ec-slate/60">{a.alcance}</p><p className="text-2xl font-semibold text-ec-dark mt-1">{formatTco2e(a.tco2e)}</p></Card>
            ))}
          </div>

          <Card
            title="Emisiones por fuente"
            action={<Button variant="secondary" onClick={exportarResumenFuente} className="inline-flex items-center gap-1.5 text-xs"><Download size={13} /> CSV</Button>}
          >
            <Table
              data={datos.porFuente}
              columns={[
                { header: 'Fuente', accessorKey: 'fuente' },
                { header: 'tCO₂e', accessorKey: 'tco2e' },
              ]}
            />
          </Card>

          <Card
            title="Emisiones por sede"
            action={<Button variant="secondary" onClick={exportarResumenSede} className="inline-flex items-center gap-1.5 text-xs"><Download size={13} /> CSV</Button>}
          >
            <Table
              data={datos.porSede}
              columns={[
                { header: 'Sede', accessorKey: 'sede' },
                { header: 'tCO₂e', accessorKey: 'tco2e' },
              ]}
            />
          </Card>

          <Card
            title="Emisiones por alcance"
            action={<Button variant="secondary" onClick={exportarResumenAlcance} className="inline-flex items-center gap-1.5 text-xs"><Download size={13} /> CSV</Button>}
          >
            <Table
              data={datos.porAlcance}
              columns={[
                { header: 'Alcance', accessorKey: 'alcance' },
                { header: 'tCO₂e', accessorKey: 'tco2e' },
              ]}
            />
          </Card>

          <Card
            title="Registros validados"
            action={<Button variant="secondary" onClick={exportarRegistros} className="inline-flex items-center gap-1.5 text-xs"><Download size={13} /> CSV</Button>}
          >
            <Table data={datos.validados} columns={columnsRegistros} emptyMessage="No hay registros validados en este periodo." />
          </Card>
        </>
      )}
    </div>
  );
}
