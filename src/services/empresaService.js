import { supabase } from './supabaseClient';

// CRUD de empresas. Uso principal: usuarios de Estrategia Climática.

export async function listarEmpresas() {
  const { data, error } = await supabase
    .from('empresas')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}

export async function obtenerEmpresa(id) {
  const { data, error } = await supabase.from('empresas').select('*').eq('id', id).single();
  if (error) throw error;
  return data;
}

export async function crearEmpresa(payload) {
  const { data, error } = await supabase.from('empresas').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function actualizarEmpresa(id, payload) {
  const { data, error } = await supabase
    .from('empresas')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function cambiarEstadoEmpresa(id, estado) {
  return actualizarEmpresa(id, { estado });
}
