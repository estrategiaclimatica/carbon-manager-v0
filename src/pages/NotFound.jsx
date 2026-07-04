import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-ec-bg text-center px-4">
      <p className="text-3xl font-semibold text-ec-dark mb-2">404</p>
      <p className="text-sm text-ec-slate/60 mb-6">La página que buscas no existe.</p>
      <Link to="/dashboard" className="btn-primary">Volver al dashboard</Link>
    </div>
  );
}
