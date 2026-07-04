import { useEffect, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { useEmpresaActual } from '../hooks/useEmpresaActual';
import { ROLE_LABELS, ROLES } from '../utils/roles';
import Card from '../components/ui/Card';
import Table from '../components/ui/Table';
import Badge from '../components/ui/Badge';
import Select from '../components/ui/Select';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import EmptyState from '../components/ui/EmptyState';

// Gestión de usuarios de la empresa activa: asignar rol y activar/inactivar
// su membresía. La creación del usuario en sí (auth.users) se hace desde
// el panel de Supabase Auth o mediante invitación (fuera de alcance del MVP).

export default function Usuarios() {
  const { empresaActivaId } = useEmpresaActual();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);

  async function cargar() {
    if (!empresaActivaId) { setLoading(false); return; }
    setLoading(true);
    const { data } = await supabase
      .from('empresa_usuarios')
      .select('id, user_id, rol, estado, created_at')
      .eq('empresa_id', empresaActivaId);
    setUsuarios(data ?? []);
    setLoading(false);
  }

  useEffect(() => { cargar(); }, [empresaActivaId]);

  async function cambiarRol(id, rol) {
    await supabase.from('empresa_usuarios').update({ rol }).eq('id', id);
    await cargar();
  }

  async function toggleEstado(usuario) {
    await supabase
      .from('empresa_usuarios')
      .update({ estado: usuario.estado === 'activo' ? 'inactivo' : 'activo' })
      .eq('id', usuario.id);
    await cargar();
  }

  const columns = [
    { header: 'Usuario (ID)', accessorKey: 'user_id' },
    {
      header: 'Rol',
      id: 'rol',
      cell: ({ row }) => (
        <Select
          value={row.original.rol}
          onChange={(e) => cambiarRol(row.original.id, e.target.value)}
          options={Object.values(ROLES)
            .filter((r) => r === ROLES.ADMIN_EMPRESA || r === ROLES.USUARIO_CARGA || r === ROLES.USUARIO_LECTURA)
            .map((r) => ({ value: r, label: ROLE_LABELS[r] }))}
        />
      ),
    },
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
        <button className="text-xs font-medium text-ec-slate/60 hover:underline" onClick={() => toggleEstado(row.original)}>
          {row.original.estado === 'activo' ? 'Desactivar' : 'Activar'}
        </button>
      ),
    },
  ];

  if (!empresaActivaId) {
    return <EmptyState title="Selecciona una empresa" description="Elige una empresa activa en el encabezado para gestionar sus usuarios." />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-ec-dark">Usuarios</h1>
        <p className="text-sm text-ec-slate/60">
          Usuarios con acceso a la empresa activa. Para crear un nuevo usuario, agrégalo primero
          desde Supabase Auth y luego vincúlalo aquí con un rol.
        </p>
      </div>
      <Card>
        {loading ? <LoadingSpinner /> : <Table data={usuarios} columns={columns} emptyMessage="Aún no hay usuarios vinculados a esta empresa." />}
      </Card>
    </div>
  );
}
