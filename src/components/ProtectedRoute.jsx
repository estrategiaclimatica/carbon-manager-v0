import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.jsx';
import LoadingSpinner from './ui/LoadingSpinner';

// Envuelve rutas privadas: exige sesión activa y, opcionalmente, un
// conjunto de roles permitidos (allowedRoles).
export default function ProtectedRoute({ children, allowedRoles }) {
  const { session, loading, rol } = useAuth();

  if (loading) {
    return <LoadingSpinner label="Verificando sesión…" />;
  }

  if (!session) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(rol)) {
    return (
      <div className="p-10 text-center">
        <p className="text-sm font-medium text-ec-dark">No tienes permiso para ver esta sección.</p>
      </div>
    );
  }

  return children;
}
