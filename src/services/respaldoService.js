import { supabase } from './supabaseClient';

const BUCKET = 'respaldos';

// Sube un archivo de respaldo al bucket de Storage y registra la fila
// correspondiente en la tabla `respaldos`.
export async function subirRespaldo({ file, registroId, empresaId, userId }) {
  const extension = file.name.split('.').pop();
  const path = `${empresaId}/${registroId}/${Date.now()}_${crypto.randomUUID()}.${extension}`;

  const { error: uploadError } = await supabase.storage.from(BUCKET).upload(path, file);
  if (uploadError) throw uploadError;

  const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(path);

  const { data, error } = await supabase
    .from('respaldos')
    .insert({
      registro_actividad_id: registroId,
      empresa_id: empresaId,
      archivo_nombre: file.name,
      archivo_tipo: file.type || extension,
      storage_path: path,
      archivo_url: urlData?.publicUrl ?? null,
      created_by: userId,
    })
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function listarRespaldosPorRegistro(registroId) {
  const { data, error } = await supabase
    .from('respaldos')
    .select('*')
    .eq('registro_actividad_id', registroId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
}
