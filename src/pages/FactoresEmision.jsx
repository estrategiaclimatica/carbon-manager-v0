import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { listarFactores, crearFactor, actualizarFactor, cambiarEstadoFactor } from '../services/factorService';
import { listarFuentes } from '../services/fuenteService';
import { useAuth } from '../hooks/useAuth.jsx';
import { puedeGestionarFactores } from '../utils/roles';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import FactorForm from '../components/forms/FactorForm';

export default function FactoresEmision() {
  const { rol } = useAuth();
  const [factores, setFactores] = useState([]);
  const [fuentes, setFuentes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState(null);
  const [saving, setSaving] = useState(false);

  const puedeEditar = puedeGestionarFactores(rol);

  async function cargar() {
    setLoading(true);
    try {
      const [f, fu] = await Promise.all([listarFactores(), listarFuentes()]);
      setFactores(f);
      setFuentes(fu);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { cargar(); }, []);

  async function handleSubmit(values) {
    setSaving(true);
    try {
      if (editando) {
        await actualizarFactor(editando.id, values);
      } else {
        await crearFactor(values);
      }
      setModalAbierto(false);
      setEditando(null);
      await cargar();
    } finally {
      setSaving(false);
    }
  }

  async function toggleEstado(factor) {
    await cambiarEstadoFactor(factor.id, factor.estado === 'activo' ? 'inactivo' : 'activo');
    await cargar();
  }

  const columns = [
    { header: 'Fuente', accessorFn: (row) => row.fuentes_emision?.nombre, id: 'fuente' },
    { header: 'Año', accessorKey: 'anio' },
    { header: 'Factor', accessorKey: 'factor' },
    { header: 'Unidad actividad', accessorKey: 'unidad_actividad' },
    { header: 'Unidad emisión', accessorKey: 'unidad_emision' },
    { header: 'Fuente bibliográfica', accessorKey: 'fuente_bibliografica' },
    {
      header: 'Estado',
      accessorKey: 'estado',
      cell: ({ row }) => <Badge status={row.original.estado}>{row.original.estado}</Badge>,
    },
    ...(puedeEditar
      ? [{
          header: '',
          id: 'acciones',
          enableSorting: false,
          cell: ({ row }) => (
            <div className="flex gap-2">
              <button className="text-xs font-medium text-ec-dark hover:underline"
                onClick={() => { setEditando(row.original); setModalAbierto(true); }}>
                Editar
              </button>
              <button className="text-xs font-medium text-ec-slate/60 hover:underline" onClick={() => toggleEstado(row.original)}>
                {row.original.estado === 'activo' ? 'Desactivar' : 'Activar'}
              </button>
            </div>
          ),
        }]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-ec-dark">Factores de emisión</h1>
          <p className="text-sm text-ec-slate/60">
            Factores usados para calcular emisiones. Los factores demo están marcados y deben
            reemplazarse por fuentes oficiales o validadas antes de usarse con clientes reales.
          </p>
        </div>
        {puedeEditar && (
          <Button onClick={() => { setEditando(null); setModalAbierto(true); }} className="inline-flex items-center gap-1.5">
            <Plus size={16} /> Nuevo factor
          </Button>
        )}
      </div>

      <Card>
        {loading ? <LoadingSpinner /> : <Table data={factores} columns={columns} emptyMessage="Aún no hay factores de emisión registrados." />}
      </Card>

      <Modal
        open={modalAbierto}
        onClose={() => { setModalAbierto(false); setEditando(null); }}
        title={editando ? 'Editar factor' : 'Nuevo factor'}
      >
        <FactorForm
          initialValues={editando ?? undefined}
          fuentes={fuentes}
          onSubmit={handleSubmit}
          onCancel={() => { setModalAbierto(false); setEditando(null); }}
          saving={saving}
        />
      </Modal>
    </div>
  );
}
