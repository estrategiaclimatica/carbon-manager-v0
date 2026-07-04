import { useRef, useState } from 'react';
import { Paperclip, Upload } from 'lucide-react';
import { subirRespaldo } from '../../services/respaldoService';
import { useAuth } from '../../hooks/useAuth.jsx';

const TIPOS_PERMITIDOS = ['.pdf', '.jpg', '.jpeg', '.png', '.xlsx', '.csv'];

export default function RespaldoUpload({ registroId, empresaId, respaldos, onUploaded }) {
  const { user } = useAuth();
  const inputRef = useRef(null);
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState('');

  async function handleFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setSubiendo(true);
    try {
      await subirRespaldo({ file, registroId, empresaId, userId: user?.id });
      onUploaded?.();
    } catch (err) {
      setError('No se pudo subir el archivo. Verifica el formato e intenta de nuevo.');
    } finally {
      setSubiendo(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <p className="text-xs font-medium text-ec-slate/70">Respaldos ({respaldos.length})</p>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={subiendo}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ec-dark hover:underline disabled:opacity-50"
        >
          <Upload size={13} /> {subiendo ? 'Subiendo…' : 'Subir archivo'}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept={TIPOS_PERMITIDOS.join(',')}
          className="hidden"
          onChange={handleFile}
        />
      </div>

      {error && <p className="text-xs text-red-600 mb-2">{error}</p>}

      {respaldos.length === 0 ? (
        <p className="text-xs text-ec-slate/40">Sin respaldos cargados. Formatos: PDF, JPG, PNG, XLSX, CSV.</p>
      ) : (
        <ul className="space-y-1">
          {respaldos.map((r) => (
            <li key={r.id} className="flex items-center gap-2 text-xs text-ec-slate">
              <Paperclip size={12} className="text-ec-slate/40" />
              <a href={r.archivo_url ?? '#'} target="_blank" rel="noreferrer" className="hover:underline truncate">
                {r.archivo_nombre}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
