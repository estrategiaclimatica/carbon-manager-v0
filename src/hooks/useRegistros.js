import { useCallback, useEffect, useState } from 'react';
import { listarRegistros } from '../services/registroService';

// Hook para cargar y refrescar registros de actividad con filtros.
export function useRegistros(filtros) {
  const [registros, setRegistros] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const recargar = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await listarRegistros(filtros);
      setRegistros(data);
    } catch (err) {
      setError(err.message ?? 'Error cargando registros');
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(filtros)]);

  useEffect(() => {
    recargar();
  }, [recargar]);

  return { registros, loading, error, recargar };
}
