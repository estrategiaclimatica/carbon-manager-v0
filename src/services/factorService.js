import { supabase } from './supabaseClient';

// Gestión de factores de emisión. Solo super_admin_ec puede escribir
// (reforzado también por RLS en la base de datos).

export async function listarFactores({ fuenteId, anio } = {}) {
  let query = supabase
    .from('factores_emision')
    .select('*, fuentes_emision ( nombre, alcance )')
    .order('anio', { ascending: false });
  if (fuenteId) query = query.eq('fuente_emision_id', fuenteId);
  if (anio) query = query.eq('anio', anio);
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

// Busca el factor ACTIVO vigente para una fuente + país + año.
export async function obtenerFactorActivo({ fuenteId, pais = 'Bolivia', anio }) {
  const { data, error } = await supabase
    .from('factores_emision')
    .select('*')
    .eq('fuente_emision_id', fuenteId)
    .eq('pais', pais)
    .eq('anio', anio)
    .eq('estado', 'activo')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function crearFactor(payload) {
  const { data, error } = await supabase.from('factores_emision').insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function actualizarFactor(id, payload) {
  const { data, error } = await supabase
    .from('factores_emision')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function cambiarEstadoFactor(id, estado) {
  return actualizarFactor(id, { estado });
}
