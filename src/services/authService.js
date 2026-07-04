import { supabase } from './supabaseClient';

// Servicio de autenticación: login, logout, sesión y perfil de rol.

export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function requestPasswordReset(email) {
  const { error } = await supabase.auth.resetPasswordForEmail(email);
  if (error) throw error;
}

// Devuelve las membresías de empresa (con rol) del usuario autenticado.
// Un usuario puede tener varias filas si Estrategia Climática le asigna
// varias empresas, o una sola fila con empresa_id = null si es staff global.
export async function getMembresias(userId) {
  const { data, error } = await supabase
    .from('empresa_usuarios')
    .select('id, empresa_id, rol, estado, empresas ( id, nombre, estado )')
    .eq('user_id', userId)
    .eq('estado', 'activo');
  if (error) throw error;
  return data;
}
