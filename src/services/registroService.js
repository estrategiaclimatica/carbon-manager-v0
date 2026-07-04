import { supabase } from './supabaseClient';
import { obtenerFactorActivo } from './factorService';
import { calcularEmisiones } from '../utils/calcularEmisiones';

// Servicio central: registros de actividad (consumos mensuales) y su
// flujo de estados: borrador -> pendiente_revision -> observado/validado
// -> incluido_reporte.

export async function listarRegistros({ empresaId, sedeId, anio, mes, alcance, estado } = {}) {
  let query = supabase
    .from('registros_actividad')
    .select(
      `*, sedes ( nombre ), fuentes_emision ( nombre, alcance ),
       resultados_emisiones ( emisiones_kgco2e, emisiones_tco2e )`
    )
    .order('periodo_anio', { ascending: false })
    .order('periodo_mes', { ascending: false });

  if (empresaId) query = query.eq('empresa_id', empresaId);
  if (sedeId) query = query.eq('sede_id', sedeId);
  if (anio) query = query.eq('periodo_anio', anio);
  if (mes) query = query.eq('periodo_mes', mes);
  if (estado) query = query.eq('estado', estado);

  const { data, error } = await query;
  if (error) throw error;

  // El filtro por alcance se aplica en memoria porque depende de la
  // fuente relacionada (fuentes_emision.alcance).
  if (alcance) {
    return data.filter((r) => r.fuentes_emision?.alcance === Number(alcance));
  }
  return data;
}

export async function crearRegistro(payload) {
  // Validaciones mínimas de negocio antes de insertar.
  if (!(Number(payload.cantidad) > 0)) {
    throw new Error('La cantidad debe ser mayor a cero.');
  }
  if (payload.periodo_mes < 1 || payload.periodo_mes > 12) {
    throw new Error('El mes debe estar entre 1 y 12.');
  }

  const { data, error } = await supabase
    .from('registros_actividad')
    .insert({ ...payload, estado: 'borrador' })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function actualizarRegistro(id, payload) {
  const { data, error } = await supabase
    .from('registros_actividad')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function enviarARevision(id) {
  return actualizarRegistro(id, { estado: 'pendiente_revision' });
}

// Valida un registro: calcula sus emisiones (usando el factor activo
// correspondiente) y guarda el resultado + cambia el estado a validado.
export async function validarRegistro(registro) {
  const factor = await obtenerFactorActivo({
    fuenteId: registro.fuente_emision_id,
    anio: registro.periodo_anio,
  });

  if (!factor) {
    throw new Error('No existe factor de emisión activo para esta fuente y año.');
  }

  const { emisiones_kgco2e, emisiones_tco2e } = calcularEmisiones(registro.cantidad, factor.factor);

  const { error: resultError } = await supabase.from('resultados_emisiones').insert({
    registro_actividad_id: registro.id,
    factor_emision_id: factor.id,
    emisiones_kgco2e,
    emisiones_tco2e,
  });
  if (resultError) throw resultError;

  return actualizarRegistro(registro.id, { estado: 'validado' });
}

export async function observarRegistro(id, observacion, userId) {
  const { error: obsError } = await supabase.from('observaciones_registro').insert({
    registro_actividad_id: id,
    observacion,
    created_by: userId,
  });
  if (obsError) throw obsError;

  return actualizarRegistro(id, { estado: 'observado' });
}

export async function listarObservaciones(registroId) {
  const { data, error } = await supabase
    .from('observaciones_registro')
    .select('*')
    .eq('registro_actividad_id', registroId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}
