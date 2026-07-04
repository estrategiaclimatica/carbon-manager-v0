import { useEffect, useMemo, useState } from 'react';
import { Plus, Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { useEmpresaActual } from '../hooks/useEmpresaActual';
import { useAuth } from '../hooks/useAuth.jsx';
import { useRegistros } from '../hooks/useRegistros';
import {
  crearRegistro, enviarARevision, validarRegistro, observarRegistro, listarObservaciones,
} from '../services/registroService';
import { listarSedes } from '../services/sedeService';
import { listarFuentes } from '../services/fuenteService';
import { listarRespaldosPorRegistro } from '../services/respaldoService';
import { formatEstadoRegistro, formatFecha, formatTco2e, nombreMes } from '../utils/formatters';
import { exportarCsv } from '../utils/exportCsv';
import { puedeCargarRegistros, puedeValidarUObservar } from '../utils/roles';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import Select from '../components/ui/Select';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import RegistroForm from '../components/forms/RegistroForm';
import RespaldoUpload from '../components/forms/RespaldoUpload';

const ESTADOS = [
  { value: '', label: 'Todos los estados' },
  { value: 'borrador', label: 'Borrador' },
  { value: 'pendiente_revision', label: 'Pendiente de revisión' },
  { value: 'observado', label: 'Observado' },
  { value: 'validado', label: 'Validado' },
  { value: 'incluido_reporte', label: 'Incluido en reporte' },
];

export default function Registros() {
  const { empresaActivaId } = useEmpresaActual();
  const { user, rol } = useAuth();
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const { registros, loading, error, recargar } = useRegistros({ empresaId: empresaActivaId, estado: estadoFiltro || undefined });

  const [sedes, setSedes] = useState([]);
  const [fuentes, setFuentes] = useState([]);
  const [modalCrear, setModalCrear] = useState(false);
  const [saving, setSaving] = useState(false);

  const [registroDetalle, setRegistroDetalle] = useState(null);
  const [respaldosDetalle, setRespaldosDetalle] = useState([]);
  const [observacionesDetalle, setObservacionesDetalle] = useState([]);
  const [textoObservacion, setTextoObservacion] = useState('');
  const [accionError, setAccionError] = useState('');

  const puedeCargar = puedeCargarRegistros(rol);
  const puedeRevisar = puedeValidarUObservar(rol);

  useEffect(() => {
    if (!empresaActivaId) return;
    listarSedes(empresaActivaId).then(setSedes).catch(() => setSedes([]));
    listarFuentes({ soloActivas: true }).then(setFuentes).catch(() => setFuentes([]));
  }, [empresaActivaId]);

  async function handleCrear(values) {
    setSaving(true);
    try {
      await crearRegistro({ ...values, empresa_id: empresaActivaId, created_by: user?.id });
      setModalCrear(false);
      await recargar();
    } finally {
      setSaving(false);
    }
  }

  async function abrirDetalle(registro) {
    setRegistroDetalle(registro);
    setAccionError('');
    const [resp, obs] = await Promise.all([
      listarRespaldosPorRegistro(registro.id),
      listarObservaciones(registro.id),
    ]);
    setRespaldosDetalle(resp);
    setObservacionesDetalle(obs);
  }

  async function refrescarDetalle() {
    if (!registroDetalle) return;
    const resp = await listarRespaldosPorRegistro(registroDetalle.id);
    setRespaldosDetalle(resp);
  }

  async function handleEnviarRevision() {
    setAccionError('');
    try {
      await enviarARevision(registroDetalle.id);
      setRegistroDetalle(null);
      await recargar();
    } catch (err) {
      setAccionError(err.message);
    }
  }

  async function handleValidar() {
    setAccionError('');
    try {
      await validarRegistro(registroDetalle);
      setRegistroDetalle(null);
      await recargar();
    } catch (err) {
      setAccionError(err.message);
    }
  }

  async function handleObservar() {
    if (!textoObservacion.trim()) {
      setAccionError('Escribe una observación antes de continuar.');
      return;
    }
    setAccionError('');
    try {
      await observarRegistro(registroDetalle.id, textoObservacion, user?.id);
      setTextoObservacion('');
      setRegistroDetalle(null);
      await recargar();
    } catch (err) {
      setAccionError(err.message);
    }
  }

  function exportar() {
    exportarCsv('registros_actividad', registros, [
      { key: 'periodo_anio', label: 'Año' },
      { key: 'periodo_mes', label: 'Mes' },
      { key: 'unidad', label: 'Unidad' },
      { key: 'cantidad', label: 'Cantidad' },
      { key: 'costo', label: 'Costo' },
      { key: 'estado', label: 'Estado' },
    ]);
  }

  const columns = useMemo(() => [
    { header: 'Periodo', accessorFn: (r) => `${nombreMes(r.periodo_mes)} ${r.periodo_anio}`, id: 'periodo' },
    { header: 'Sede', accessorFn: (r) => r.sedes?.nombre, id: 'sede' },
    { header: 'Fuente', accessorFn: (r) => r.fuentes_emision?.nombre, id: 'fuente' },
    { header: 'Alcance', accessorFn: (r) => r.fuentes_emision?.alcance, id: 'alcance' },
    { header: 'Cantidad', accessorFn: (r) => `${r.cantidad} ${r.unidad}`, id: 'cantidad' },
    {
      header: 'Emisiones',
      id: 'emisiones',
      accessorFn: (r) => r.resultados_emisiones?.[0]?.emisiones_tco2e ?? null,
      cell: ({ getValue }) => (getValue() != null ? formatTco2e(getValue()) : '—'),
    },
    {
      header: 'Estado',
      accessorKey: 'estado',
      cell: ({ row }) => <Badge status={row.original.estado}>{formatEstadoRegistro(row.original.estado)}</Badge>,
    },
    {
      header: '',
      id: 'acciones',
      enableSorting: false,
      cell: ({ row }) => (
        <button className="text-xs font-medium text-ec-dark hover:underline" onClick={() => abrirDetalle(row.original)}>
          Ver detalle
        </button>
      ),
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
  ], []);

  if (!empresaActivaId) {
    return <EmptyState title="Selecciona una empresa" description="Elige una empresa activa en el encabezado para ver sus registros." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-semibold text-ec-dark">Registros de actividad</h1>
          <p className="text-sm text-ec-slate/60">Consumos mensuales cargados por sede y fuente de emisión.</p>
        </div>
        <div className="flex gap-3">
          <Select value={estadoFiltro} onChange={(e) => setEstadoFiltro(e.target.value)} options={ESTADOS} />
          <Button variant="secondary" onClick={exportar}>Exportar CSV</Button>
          {puedeCargar && (
            <Button onClick={() => setModalCrear(true)} className="inline-flex items-center gap-1.5">
              <Plus size={16} /> Nuevo registro
            </Button>
          )}
        </div>
      </div>

      <Card>
        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <p className="text-sm text-red-600 py-6 text-center">{error}</p>
        ) : (
          <Table data={registros} columns={columns} emptyMessage="Aún no hay registros para los filtros seleccionados." />
        )}
      </Card>

      <Modal open={modalCrear} onClose={() => setModalCrear(false)} title="Nuevo registro de actividad">
        <RegistroForm sedes={sedes} fuentes={fuentes} onSubmit={handleCrear} onCancel={() => setModalCrear(false)} saving={saving} />
      </Modal>

      <Modal open={!!registroDetalle} onClose={() => setRegistroDetalle(null)} title="Detalle del registro" size="lg">
        {registroDetalle && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><p className="label-field">Periodo</p><p>{nombreMes(registroDetalle.periodo_mes)} {registroDetalle.periodo_anio}</p></div>
              <div><p className="label-field">Estado</p><Badge status={registroDetalle.estado}>{formatEstadoRegistro(registroDetalle.estado)}</Badge></div>
              <div><p className="label-field">Sede</p><p>{registroDetalle.sedes?.nombre}</p></div>
              <div><p className="label-field">Fuente</p><p>{registroDetalle.fuentes_emision?.nombre} (Alcance {registroDetalle.fuentes_emision?.alcance})</p></div>
              <div><p className="label-field">Cantidad</p><p>{registroDetalle.cantidad} {registroDetalle.unidad}</p></div>
              <div><p className="label-field">Emisiones</p><p>{registroDetalle.resultados_emisiones?.[0] ? formatTco2e(registroDetalle.resultados_emisiones[0].emisiones_tco2e) : 'Pendiente de validación'}</p></div>
              {registroDetalle.descripcion && (
                <div className="col-span-2"><p className="label-field">Descripción</p><p>{registroDetalle.descripcion}</p></div>
              )}
            </div>

            <RespaldoUpload
              registroId={registroDetalle.id}
              empresaId={empresaActivaId}
              respaldos={respaldosDetalle}
              onUploaded={refrescarDetalle}
            />

            {observacionesDetalle.length > 0 && (
              <div>
                <p className="label-field mb-1">Historial de observaciones</p>
                <ul className="space-y-2">
                  {observacionesDetalle.map((o) => (
                    <li key={o.id} className="text-xs bg-amber-50 border border-amber-100 rounded-lg p-2.5 text-amber-800">
                      <p>{o.observacion}</p>
                      <p className="text-amber-600/70 mt-1">{formatFecha(o.created_at)}</p>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {accionError && (
              <p className="text-xs text-red-600 flex items-center gap-1.5"><AlertCircle size={13} /> {accionError}</p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-ec-border">
              {puedeCargar && registroDetalle.estado === 'borrador' && (
                <Button onClick={handleEnviarRevision} className="inline-flex items-center gap-1.5">
                  <Send size={14} /> Enviar a revisión
                </Button>
              )}

              {puedeRevisar && registroDetalle.estado === 'pendiente_revision' && (
                <div className="flex gap-3 flex-1">
                  <Button onClick={handleValidar} className="inline-flex items-center gap-1.5">
                    <CheckCircle2 size={14} /> Validar
                  </Button>
                  <div className="flex-1 flex gap-2">
                    <input
                      className="input-field"
                      placeholder="Escribe una observación…"
                      value={textoObservacion}
                      onChange={(e) => setTextoObservacion(e.target.value)}
                    />
                    <Button variant="secondary" onClick={handleObservar}>Observar</Button>
                  </div>
                </div>
              )}

              {registroDetalle.estado === 'validado' && (
                <p className="text-xs text-ec-slate/50">
                  Este registro fue validado. Solo el equipo de Estrategia Climática puede modificarlo.
                </p>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
