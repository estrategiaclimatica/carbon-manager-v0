import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase } from '../services/supabaseClient';
import { getMembresias } from '../services/authService';

// Contexto global de autenticación: sesión de Supabase + membresías
// (empresa + rol) del usuario, y la "empresa activa" seleccionada.

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [membresias, setMembresias] = useState([]);
  const [empresaActivaId, setEmpresaActivaId] = useState(null);
  const [loading, setLoading] = useState(true);

  const cargarMembresias = useCallback(async (userId) => {
    try {
      const data = await getMembresias(userId);
      setMembresias(data ?? []);
      if (data && data.length > 0) {
        const guardada = localStorage.getItem('ec_empresa_activa');
        const existe = data.find((m) => m.empresa_id === guardada);
        setEmpresaActivaId(existe ? guardada : data[0].empresa_id);
      }
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Error cargando membresías de usuario', err);
      setMembresias([]);
    }
  }, []);

  useEffect(() => {
    let activo = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!activo) return;
      setSession(data.session);
      if (data.session?.user) {
        cargarMembresias(data.session.user.id).finally(() => setLoading(false));
      } else {
        setLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nuevaSesion) => {
      setSession(nuevaSesion);
      if (nuevaSesion?.user) {
        cargarMembresias(nuevaSesion.user.id);
      } else {
        setMembresias([]);
        setEmpresaActivaId(null);
      }
    });

    return () => {
      activo = false;
      listener.subscription.unsubscribe();
    };
  }, [cargarMembresias]);

  const seleccionarEmpresa = useCallback((empresaId) => {
    setEmpresaActivaId(empresaId);
    localStorage.setItem('ec_empresa_activa', empresaId ?? '');
  }, []);

  const membresiaActiva = useMemo(
    () => membresias.find((m) => m.empresa_id === empresaActivaId) ?? membresias[0] ?? null,
    [membresias, empresaActivaId]
  );

  // El rol "efectivo" del usuario para la empresa activa. Si el usuario es
  // staff EC con membresía global (empresa_id null), su rol aplica a todas.
  const rol = membresiaActiva?.rol ?? null;

  const value = {
    session,
    user: session?.user ?? null,
    loading,
    membresias,
    membresiaActiva,
    empresaActivaId,
    empresaActiva: membresiaActiva?.empresas ?? null,
    rol,
    seleccionarEmpresa,
    recargarMembresias: () => session?.user && cargarMembresias(session.user.id),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
