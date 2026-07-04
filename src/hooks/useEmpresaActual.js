import { useAuth } from './useAuth.jsx';
import { esStaffEc } from '../utils/roles';

// Hook de conveniencia: expone la empresa actualmente seleccionada y si
// el usuario tiene acceso "global" (staff de Estrategia Climática) para
// poder cambiar de empresa vía selector en el header.
export function useEmpresaActual() {
  const { empresaActivaId, empresaActiva, membresias, seleccionarEmpresa, rol } = useAuth();

  const esGlobal = esStaffEc(rol);

  return {
    empresaActivaId,
    empresaActiva,
    empresasDisponibles: membresias.map((m) => m.empresas).filter(Boolean),
    seleccionarEmpresa,
    esGlobal,
  };
}
