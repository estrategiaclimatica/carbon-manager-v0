import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useEmpresaActual } from '../hooks/useEmpresaActual';
import { listarSedes, crearSede, actualizarSede, cambiarEstadoSede } from '../services/sedeService';
import { puedeCrearSedes } from '../utils/roles';
import { useAuth } from '../hooks/useAuth.jsx';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';
import SedeForm from '../components/forms/SedeForm';

export default function Sedes() {
  const { empresaActivaId } = useEmpresaActual();
  const { rol } = useAuth();
  const [sedes, setSedes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [sedeEditando, setSedeEditando] = useState(null);
  const [saving, setSaving] = useState(false);

  async function cargar() {
    if (!empresaActivaId) { setLoading(false); return; }
    setLoading(true);
    try {
      setSedes(await listarSedes(empresaActivaId));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { cargar(); }, [empresaActivaId]);

  async function handleSubmit(values) {
    setSaving(true);
    try {
      if (sedeEditando) {
        await actualizarSede(sedeEditando.id, values);
      } else {
        await crearSede({ ...values, empresa_id: empresaActivaId });
      }
      setModalAbierto(false);
      setSedeEditando(null);
      await cargar();
    } finally {
      setSaving(false);
    }
  }

  async function toggleEstado(sede) {
    await cambiarEstadoSede(sede.id, sede.estado === 'activa' ? 'inactiva' : 'activa');
    await cargar();
  }

  const columns = [
    { header: 'Nombre', accessorKey: 'nombre' },
    { header: 'Tipo', accessorKey: 'tipo_sede' },
    { header: 'Ciudad', accessorKey: 'ciudad' },
    { header: 'Trabajadores', accessorKey: 'numero_trabajadores' },
    {
      header: 'Estado',
      accessorKey: 'estado',
      cell: ({ row }) => <Badge status={row.original.estado}>{row.original.estado}</Badge>,
    },
    {
      header: '',
      id: 'acciones',
      enableSorting: false,
      cell: ({ row }) => (
        <div className="flex gap-2">
          <button className="text-xs font-medium text-ec-dark hover:underline"
            onClick={() => { setSedeEditando(row.original); setModalAbierto(true); }}>
            Editar
          </button>
          <button className="text-xs font-medium text-ec-slate/60 hover:underline" onClick={() => toggleEstado(row.original)}>
            {row.original.estado === 'activa' ? 'Desactivar' : 'Activar'}
          </button>
        </div>
      ),
    },
  ];

  if (!empresaActivaId) {
    return <EmptyState title="Selecciona una empresa" description="Elige una empresa activa en el encabezado para ver sus sedes." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-ec-dark">Sedes</h1>
          <p className="text-sm text-ec-slate/60">Sedes registradas para la empresa activa.</p>
        </div>
        {puedeCrearSedes(rol) && (
          <Button onClick={() => { setSedeEditando(null); setModalAbierto(true); }} className="inline-flex items-center gap-1.5">
            <Plus size={16} /> Nueva sede
          </Button>
        )}
      </div>

      <Card>
        {loading ? <LoadingSpinner /> : <Table data={sedes} columns={columns} emptyMessage="Aún no hay sedes registradas para esta empresa." />}
      </Card>

      <Modal
        open={modalAbierto}
        onClose={() => { setModalAbierto(false); setSedeEditando(null); }}
        title={sedeEditando ? 'Editar sede' : 'Nueva sede'}
      >
        <SedeForm
          initialValues={sedeEditando ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => { setModalAbierto(false); setSedeEditando(null); }}
          saving={saving}
        />
      </Modal>
    </div>
  );
}
