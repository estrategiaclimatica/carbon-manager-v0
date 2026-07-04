import { supabase } from './supabaseClient';

// Catálogo de fuentes de emisión (alcance 1, 2 o 3).

export async function listarFuentes({ soloActivas = false } = {}) {
  let query = supabase.from('fuentes_emision').select('*').order('alcance').order('nombre');
  if (soloActivas) query = query.eq('estado', 'activa');
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function crearFuente(payload) {
  const { data, error } = await supabase.from('fuentes_emision').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function actualizarFuente(id, payload) {
  const { data, error } = await supabase
    .from('fuentes_emision')
    .update(payload)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}
