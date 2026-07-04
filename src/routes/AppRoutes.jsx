import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import DashboardLayout from '../components/layout/DashboardLayout';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Empresas from '../pages/Empresas';
import Sedes from '../pages/Sedes';
import Registros from '../pages/Registros';
import FactoresEmision from '../pages/FactoresEmision';
import Reportes from '../pages/Reportes';
import Usuarios from '../pages/Usuarios';
import Configuracion from '../pages/Configuracion';
import NotFound from '../pages/NotFound';
import { ROLES } from '../utils/roles';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/sedes" element={<Sedes />} />
        <Route path="/registros" element={<Registros />} />
        <Route path="/reportes" element={<Reportes />} />
        <Route path="/configuracion" element={<Configuracion />} />

        <Route
          path="/empresas"
          element={
            <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN_EC]}>
              <Empresas />
            </ProtectedRoute>
          }
        />
        <Route
          path="/factores"
          element={
            <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN_EC, ROLES.CONSULTOR_EC]}>
              <FactoresEmision />
            </ProtectedRoute>
          }
        />
        <Route
          path="/usuarios"
          element={
            <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN_EC, ROLES.ADMIN_EMPRESA]}>
              <Usuarios />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
