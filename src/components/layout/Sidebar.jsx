import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Building2, MapPin, ClipboardList, FlaskConical,
  FileBarChart, Users, Settings, Leaf,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.jsx';
import { esStaffEc, puedeGestionarEmpresas, puedeGestionarFactores, puedeGestionarUsuarios } from '../../utils/roles';

const linkBase =
  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors';
const linkActive = 'bg-ec-dark text-white';
const linkInactive = 'text-ec-slate/80 hover:bg-ec-emerald50 hover:text-ec-dark';

export default function Sidebar() {
  const { rol } = useAuth();

  const items = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, show: true },
    { to: '/empresas', label: 'Empresas', icon: Building2, show: puedeGestionarEmpresas(rol) },
    { to: '/sedes', label: 'Sedes', icon: MapPin, show: true },
    { to: '/registros', label: 'Registros', icon: ClipboardList, show: true },
    { to: '/factores', label: 'Factores de emisión', icon: FlaskConical, show: puedeGestionarFactores(rol) || esStaffEc(rol) },
    { to: '/reportes', label: 'Reportes', icon: FileBarChart, show: true },
    { to: '/usuarios', label: 'Usuarios', icon: Users, show: puedeGestionarUsuarios(rol) },
    { to: '/configuracion', label: 'Configuración', icon: Settings, show: true },
  ];

  return (
    <aside className="w-64 shrink-0 bg-white border-r border-ec-border h-screen sticky top-0 flex flex-col">
      <div className="flex items-center gap-2 px-5 py-5 border-b border-ec-border">
        <div className="h-8 w-8 rounded-lg bg-ec-dark flex items-center justify-center">
          <Leaf size={18} className="text-ec-emerald100" />
        </div>
        <div>
          <p className="text-sm font-semibold text-ec-dark leading-tight">EC Carbon Manager</p>
          <p className="text-[11px] text-ec-slate/50 leading-tight">Estrategia Climática</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {items
          .filter((item) => item.show)
          .map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `${linkBase} ${isActive ? linkActive : linkInactive}`}
            >
              <Icon size={17} />
              {label}
            </NavLink>
          ))}
      </nav>
    </aside>
  );
}
