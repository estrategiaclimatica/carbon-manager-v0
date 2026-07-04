import { useAuth } from '../hooks/useAuth.jsx';
import { useEmpresaActual } from '../hooks/useEmpresaActual';
import { ROLE_LABELS } from '../utils/roles';
import Card from '../components/ui/Card';

export default function Configuracion() {
  const { user, rol } = useAuth();
  const { empresaActiva } = useEmpresaActual();

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-lg font-semibold text-ec-dark">Configuración</h1>
        <p className="text-sm text-ec-slate/60">Datos de tu cuenta y empresa activa.</p>
      </div>

      <Card title="Cuenta">
        <dl className="text-sm space-y-3">
          <div><dt className="label-field">Correo</dt><dd>{user?.email}</dd></div>
          <div><dt className="label-field">Rol</dt><dd>{ROLE_LABELS[rol] ?? '—'}</dd></div>
        </dl>
      </Card>

      <Card title="Empresa activa">
        <dl className="text-sm space-y-3">
          <div><dt className="label-field">Nombre</dt><dd>{empresaActiva?.nombre ?? '—'}</dd></div>
          <div><dt className="label-field">Estado</dt><dd>{empresaActiva?.estado ?? '—'}</dd></div>
        </dl>
      </Card>

      <p className="text-xs text-ec-slate/40">
        Esta versión del MVP no incluye edición de perfil ni cambio de contraseña desde la
        interfaz; usa "¿Olvidaste tu contraseña?" en la pantalla de login para restablecerla.
      </p>
    </div>
  );
}
