import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { listarEmpresas, crearEmpresa, actualizarEmpresa, cambiarEstadoEmpresa } from '../services/empresaService';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmpresaForm from '../components/forms/EmpresaForm';

export default function Empresas() {
  const [empresas, setEmpresas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalAbierto, setModalAbierto] = useState(false);
  const [empresaEditando, setEmpresaEditando] = useState(null);
  const [saving, setSaving] = useState(false);

  async function cargar() {
    setLoading(true);
    try {
      setEmpresas(await listarEmpresas());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { cargar(); }, []);

  async function handleSubmit(values) {
    setSaving(true);
    try {
      if (empresaEditando) {
        await actualizarEmpresa(empresaEditando.id, values);
      } else {
        await crearEmpresa(values);
      }
      setModalAbierto(false);
      setEmpresaEditando(null);
      await cargar();
    } finally {
      setSaving(false);
    }
  }

  async function toggleEstado(empresa) {
    await cambiarEstadoEmpresa(empresa.id, empresa.estado === 'activa' ? 'inactiva' : 'activa');
    await cargar();
  }

  const columns = [
    { header: 'Nombre', accessorKey: 'nombre' },
    { header: 'Sector', accessorKey: 'sector' },
    { header: 'Ciudad', accessorKey: 'ciudad' },
    { header: 'Plan', accessorKey: 'plan' },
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
          <button
            className="text-xs font-medium text-ec-dark hover:underline"
            onClick={() => { setEmpresaEditando(row.original); setModalAbierto(true); }}
          >
            Editar
          </button>
          <button
            className="text-xs font-medium text-ec-slate/60 hover:underline"
            onClick={() => toggleEstado(row.original)}
          >
            {row.original.estado === 'activa' ? 'Desactivar' : 'Activar'}
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-ec-dark">Empresas</h1>
          <p className="text-sm text-ec-slate/60">Gestiona las empresas cliente de Estrategia Climática.</p>
        </div>
        <Button onClick={() => { setEmpresaEditando(null); setModalAbierto(true); }} className="inline-flex items-center gap-1.5">
          <Plus size={16} /> Nueva empresa
        </Button>
      </div>

      <Card>
        {loading ? <LoadingSpinner /> : <Table data={empresas} columns={columns} emptyMessage="Aún no hay empresas registradas." />}
      </Card>

      <Modal
        open={modalAbierto}
        onClose={() => { setModalAbierto(false); setEmpresaEditando(null); }}
        title={empresaEditando ? 'Editar empresa' : 'Nueva empresa'}
      >
        <EmpresaForm
          initialValues={empresaEditando ?? undefined}
          onSubmit={handleSubmit}
          onCancel={() => { setModalAbierto(false); setEmpresaEditando(null); }}
          saving={saving}
        />
      </Modal>
    </div>
  );
}
