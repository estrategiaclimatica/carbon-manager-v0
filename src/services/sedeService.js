import { supabase } from './supabaseClient';

// CRUD de sedes, siempre acotado a una empresa.

export async function listarSedes(empresaId) {
  let query = supabase.from('sedes').select('*').order('nombre', { ascending: true });
  if (empresaId) query = query.eq('empresa_id', empresaId);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function crearSede(payload) {
  const { data, error } = await supabase.from('sedes').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function actualizarSede(id, payload) {
  const { data, error } = await supabase
    .from('sedes')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function cambiarEstadoSede(id, estado) {
  return actualizarSede(id, { estado });
}
