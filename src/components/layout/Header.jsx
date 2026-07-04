import { LogOut, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth.jsx';
import { useEmpresaActual } from '../../hooks/useEmpresaActual';
import { signOut } from '../../services/authService';
import { ROLE_LABELS } from '../../utils/roles';

export default function Header() {
  const { user, rol } = useAuth();
  const { empresaActiva, empresasDisponibles, seleccionarEmpresa, esGlobal } = useEmpresaActual();
  const [abierto, setAbierto] = useState(false);

  async function handleLogout() {
    await signOut();
  }

  return (
    <header className="h-16 shrink-0 bg-white border-b border-ec-border flex items-center justify-between px-6 sticky top-0 z-10">
      <div className="relative">
        <button
          onClick={() => setAbierto((v) => !v)}
          disabled={!esGlobal && empresasDisponibles.length <= 1}
          className="flex items-center gap-2 text-sm font-medium text-ec-dark disabled:cursor-default"
        >
          {empresaActiva?.nombre ?? 'Sin empresa asignada'}
          {(esGlobal || empresasDisponibles.length > 1) && <ChevronDown size={15} />}
        </button>

        {abierto && (
          <div className="absolute mt-2 w-64 bg-white border border-ec-border rounded-lg shadow-card py-1 z-20">
            {empresasDisponibles.map((e) => (
              <button
                key={e.id}
                onClick={() => {
                  seleccionarEmpresa(e.id);
                  setAbierto(false);
                }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-ec-emerald50 text-ec-slate"
              >
                {e.nombre}
              </button>
            ))}
            {empresasDisponibles.length === 0 && (
              <p className="px-3 py-2 text-sm text-ec-slate/50">No hay empresas asignadas</p>
            )}
          </div>
        )}
      </div>

      <div className="flex items-center gap-4">
        <div className="text-right leading-tight">
          <p className="text-sm font-medium text-ec-dark">{user?.email}</p>
          <p className="text-xs text-ec-slate/50">{ROLE_LABELS[rol] ?? 'Sin rol asignado'}</p>
        </div>
        <button
          onClick={handleLogout}
          className="p-2 rounded-lg text-ec-slate/60 hover:bg-ec-emerald50 hover:text-ec-dark"
          aria-label="Cerrar sesión"
          title="Cerrar sesión"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}
